
import stripe from "stripe";
import { Purchase } from "../models/Purchase.js";
import User from "../models/User.js";
import Course from "../models/Course.js";

const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

// Idempotently finalize a purchase and enroll the user in the course
export const completePurchase = async (purchaseId) => {
  const purchaseData = await Purchase.findById(purchaseId);

  if (!purchaseData) {
    return {
      success: false,
      status: 404,
      message: "Purchase not found"
    };
  }

  // Prevent duplicate enrollment if already completed
  if (purchaseData.status === "completed") {
    return {
      success: true,
      alreadyCompleted: true,
      purchaseData
    };
  }

  const [userData, courseData] = await Promise.all([
    User.findById(purchaseData.userId),
    Course.findById(purchaseData.courseId)
  ]);

  if (!userData || !courseData) {
    return {
      success: false,
      status: 404,
      message: "User or course not found"
    };
  }

  // Add course to user's enrolled courses
  await User.findByIdAndUpdate(userData._id, {
    $addToSet: {
      enrolledCourses: courseData._id
    }
  });

  // Add user ID to course's enrolled students
  await Course.findByIdAndUpdate(courseData._id, {
    $addToSet: {
      enrolledStudents: userData._id
    }
  });

  // Mark purchase as completed
  purchaseData.status = "completed";
  await purchaseData.save();

  console.log(
    `Enrollment successful: User ${userData._id}, Course ${courseData._id}`
  );

  return {
    success: true,
    alreadyCompleted: false,
    purchaseData
  };
};

// Stripe Webhook
export const stripeWebhooks = async (request, response) => {
  const signature = request.headers["stripe-signature"];

  let event;

  // Verify Stripe webhook signature
  try {
    event = stripeInstance.webhooks.constructEvent(
      request.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Stripe webhook signature error:", error.message);
    return response.status(400).send(
      `Webhook Error: ${error.message}`
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;

        // Only enroll users after successful payment
        if (session.payment_status !== "paid") {
          console.log("Payment not completed yet:", session.id);
          break;
        }

        const purchaseId = session.metadata?.purchaseId;

        if (!purchaseId) {
          console.error("Purchase ID missing from Stripe metadata");
          return response.status(400).json({
            success: false,
            message: "Purchase ID missing"
          });
        }

        const result = await completePurchase(purchaseId);

        if (!result.success) {
          console.error(result.message, purchaseId);
          return response.status(result.status).json({
            success: false,
            message: result.message
          });
        }

        if (result.alreadyCompleted) {
          console.log("Purchase already completed:", purchaseId);
        }

        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object;
        const purchaseId = session.metadata?.purchaseId;

        if (purchaseId) {
          await Purchase.findByIdAndUpdate(purchaseId, {
            status: "failed"
          });
        }

        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return response.status(200).json({ received: true });

  } catch (error) {
    console.error("Stripe webhook processing error:", error);

    // A 500 response tells Stripe to retry the webhook
    return response.status(500).json({
      success: false,
      message: "Webhook processing failed"
    });
  }
};
