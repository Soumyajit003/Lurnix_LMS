
import Community from "../models/Community.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

// Get all communities
export const getCommunities = async (req, res) => {
    try {
        const communities = await Community.find();
        res.json({ success: true, communities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get posts for a specific community slug
export const getCommunityPosts = async (req, res) => {
    try {
        const { slug } = req.params;

        const community = await Community.findOne({ slug });

        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        const posts = await Post.find({ community: community._id })
            .populate("author", "name imageUrl")
            .sort({ createdAt: -1 });

        res.json({ success: true, posts, community });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create a new post
export const createPost = async (req, res) => {
    try {
        const { title, content, communityId } = req.body;

        // JWT middleware provides req.userId
        const authorId = req.userId;

        if (!authorId) {
            return res.status(401).json({
                success: false,
                message: "Please log in to create a post"
            });
        }

        if (!title?.trim() || !content?.trim() || !communityId) {
            return res.status(400).json({
                success: false,
                message: "Title, content and community are required"
            });
        }

        const community = await Community.findById(communityId);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        const newPost = new Post({
            title: title.trim(),
            content: content.trim(),
            author: authorId,
            community: communityId
        });

        await newPost.save();

        res.status(201).json({
            success: true,
            message: "Post created successfully",
            post: newPost
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get post details and comments
export const getPostDetails = async (req, res) => {
    try {
        const { postId } = req.params;

        const post = await Post.findById(postId)
            .populate("author", "name imageUrl")
            .populate("community", "name slug");

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comments = await Comment.find({ post: postId })
            .populate("author", "name imageUrl")
            .sort({ createdAt: -1 });

        res.json({ success: true, post, comments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Add a comment
export const addComment = async (req, res) => {
    try {
        const { content, postId } = req.body;

        // JWT middleware provides req.userId
        const authorId = req.userId;

        if (!authorId) {
            return res.status(401).json({
                success: false,
                message: "Please log in to comment"
            });
        }

        if (!content?.trim() || !postId) {
            return res.status(400).json({
                success: false,
                message: "Comment content and post are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const newComment = new Comment({
            content: content.trim(),
            author: authorId,
            post: postId
        });

        await newComment.save();

        await Post.findByIdAndUpdate(postId, {
            $inc: { commentsCount: 1 }
        });

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: newComment
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Seed initial communities
export const seedCommunities = async (req, res) => {
    try {
        const initialCommunities = [
            {
                name: "Backend Community",
                slug: "backend",
                description: "Discuss everything related to servers, databases, and APIs."
            },
            {
                name: "Frontend Community",
                slug: "frontend",
                description: "Focus on UI/UX, React, CSS, and modern web interfaces."
            },
            {
                name: "DevOps Community",
                slug: "devops",
                description: "Clouds, CI/CD, Docker, and infrastructure as code."
            },
            {
                name: "AI / ML Community",
                slug: "ai-ml",
                description: "Artificial Intelligence, Machine Learning, and Data Science."
            },
            {
                name: "General Discussion",
                slug: "general",
                description: "A place for off-topic chats and general tech talk."
            }
        ];

        for (const community of initialCommunities) {
            await Community.findOneAndUpdate(
                { slug: community.slug },
                community,
                { upsert: true, new: true }
            );
        }

        res.json({
            success: true,
            message: "Communities seeded successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete a post
export const deletePost = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please log in"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (String(post.author) !== String(userId)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this post"
            });
        }

        await Comment.deleteMany({ post: postId });
        await Post.findByIdAndDelete(postId);

        res.json({
            success: true,
            message: "Post deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete a comment
export const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please log in"
            });
        }

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (String(comment.author) !== String(userId)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this comment"
            });
        }

        await Comment.findByIdAndDelete(commentId);

        await Post.findByIdAndUpdate(comment.post, {
            $inc: { commentsCount: -1 }
        });

        res.json({
            success: true,
            message: "Comment deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
