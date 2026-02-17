import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Snippet from "../../models/snippets/SnippetModel.js";

/* ===========================
   CREATE SNIPPET
=========================== */
export const createSnippet = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { title, description, code, language, tags, isPublic } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized! Please login" });
  }

  if (!title || title.length < 3) {
    return res.status(400).json({
      message: "Title must be at least 3 characters long",
    });
  }

  if (!description || description.length < 10) {
    return res.status(400).json({
      message: "Description must be at least 10 characters long",
    });
  }

  if (!code || code.length < 30) {
    return res.status(400).json({
      message: "Code must be at least 30 characters long",
    });
  }

  if (
    !tags ||
    !Array.isArray(tags) ||
    !tags.every((tag) => mongoose.Types.ObjectId.isValid(tag))
  ) {
    return res.status(400).json({ message: "Invalid tags provided" });
  }

  const snippet = await Snippet.create({
    title,
    description,
    code,
    language,
    tags,
    isPublic,
    user: userId,
  });

  res.status(201).json(snippet);
});

/* ===========================
   GET PUBLIC SNIPPETS
=========================== */
export const getPublicSnippets = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const tagId = req.query.tagId;
  const search = req.query.search;

  const skip = (page - 1) * limit;
  //agar public : true h tabhi 
  const query = { isPublic: true };

  if (tagId) query.tags = { $in: [tagId] };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const snippets = await Snippet.find(query)
    .populate("tags", "name")
    .populate("user", "_id name photo")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalSnippets = await Snippet.countDocuments(query);

  res.status(200).json({
    totalSnippets,
    totalPages: Math.ceil(totalSnippets / limit),
    currentPage: page,
    snippets,
  });
});

/* ===========================
   GET USER SNIPPETS (PRIVATE + PUBLIC OWNED)
=========================== */
export const getUserSnippets = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized! Please login" });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const tagId = req.query.tagId;
  const search = req.query.search;

  const skip = (page - 1) * limit;
  const query = { user: userId };

  if (tagId) query.tags = { $in: [tagId] };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const snippets = await Snippet.find(query)
    .populate("tags", "name")
    .populate("user", "_id name photo")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalSnippets = await Snippet.countDocuments(query);

  res.status(200).json({
    totalSnippets,
    totalPages: Math.ceil(totalSnippets / limit),
    currentPage: page,
    snippets,
  });
});

/* ===========================
   GET SINGLE USER SNIPPET
=========================== */
export const getUserSnippet = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const snippetId = req.params.id;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized! Please login" });
  }

  const snippet = await Snippet.findOne({
    _id: snippetId,
    user: userId,
  })
    .populate("tags", "name")
    .populate("user", "_id name photo");

  if (!snippet) {
    return res.status(404).json({ message: "Snippet not found" });
  }

  res.status(200).json(snippet);
});

/* ===========================
   GET SINGLE PUBLIC SNIPPET
=========================== */
export const getPublicSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({
    _id: req.params.id,
    isPublic: true,
  })
    .populate("tags", "name")
    .populate("user", "_id name photo");

  if (!snippet) {
    return res.status(404).json({ message: "Snippet not found" });
  }

  res.status(200).json(snippet);
});

/* ===========================
   UPDATE SNIPPET
=========================== */
export const updateSnippet = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const snippetId = req.params.id;

  const snippet = await Snippet.findOne({
    _id: snippetId,
    user: userId,
  });

  if (!snippet) {
    return res.status(404).json({ message: "Snippet not found" });
  }

  const { title, description, code, language, tags, isPublic } = req.body;

  if (title) snippet.title = title;
  if (description) snippet.description = description;
  if (code) snippet.code = code;
  if (language) snippet.language = language;
  if (tags) snippet.tags = tags;

  if (typeof isPublic === "boolean") {
    snippet.isPublic = isPublic;
  }

  await snippet.save();
  res.status(200).json(snippet);
});

/* ===========================
   DELETE SNIPPET
=========================== */
export const deleteSnippet = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const snippetId = req.params.id;

  const snippet = await Snippet.findOne({
    _id: snippetId,
    user: userId,
  });

  if (!snippet) {
    return res.status(404).json({ message: "Snippet not found" });
  }

  await Snippet.deleteOne({ _id: snippetId });
  res.status(200).json({ message: "Snippet deleted successfully" });
});

/* ===========================
   LIKE / UNLIKE SNIPPET
=========================== */
export const likeSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findById(req.params.id);
  const userId = req.user._id;

  if (!snippet) {
    return res.status(404).json({ message: "Snippet not found" });
  }

  const alreadyLiked = snippet.likedBy.includes(userId);

  if (alreadyLiked) {
    snippet.likes -= 1;
    snippet.likedBy = snippet.likedBy.filter(
      (id) => id.toString() !== userId.toString()
    );
  } else {
    snippet.likes += 1;
    snippet.likedBy.push(userId);
  }

  await snippet.save();
  res.status(200).json({ likes: snippet.likes });
});

/* ===========================
   GET LIKED SNIPPETS
=========================== */
export const getLikedSnippets = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const tagId = req.query.tagId;
  const search = req.query.search;

  const skip = (page - 1) * limit;
  const query = { likedBy: userId };

  if (tagId) query.tags = { $in: [tagId] };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const snippets = await Snippet.find(query)
    .populate("tags", "name")
    .populate("user", "_id name photo")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalSnippets = await Snippet.countDocuments(query);

  res.status(200).json({
    totalSnippets,
    totalPages: Math.ceil(totalSnippets / limit),
    currentPage: page,
    snippets,
  });
});

/* ===========================
   LEADERBOARD
=========================== */
export const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await Snippet.aggregate([
    { $match: { isPublic: true } }, //filter only public snippet

    {
      $group: {
        _id: "$user",//group snippet by user , one group per user banao
        totalLikes: { $sum: "$likes" }, //sum of likes of all snippet by that user
        snippetCount: { $sum: 1 }, //how many snippets user created
      },
    },
    {
      $lookup: { //join user details
        from: "users",
        localField: "_id", //match user id from group with id in users collection
        foreignField: "_id",
        as: "userInfo",
      },
    },

    //lookup returns an array so we need to unwind into object
    { $unwind: "$userInfo" },
    {
      $project: { //what fields to return
        userId: "$userInfo._id",
        name: "$userInfo.name",
        photo: "$userInfo.photo",
        totalLikes: 1,
        snippetCount: 1,
        score: {
          $add: [
            "$totalLikes",
            { $multiply: ["$snippetCount", 10] },
          ],
        },
      },
    },
    { $sort: { score: -1 } },
    { $limit: 100 },
  ]);

  res.status(200).json(leaderboard);
});

/* ===========================
   POPULAR SNIPPETS
=========================== */
export const getPopularSnippets = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const tagId = req.query.tagId;
  const search = req.query.search;

  const skip = (page - 1) * limit;
  const query = { isPublic: true };

  if (tagId) query.tags = { $in: [tagId] };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const snippets = await Snippet.find(query)
    .populate("tags", "name")
    .populate("user", "_id name photo")
    .sort({ likes: -1 })
    .skip(skip)
    .limit(limit);

  const totalSnippets = await Snippet.countDocuments(query);

  res.status(200).json({
    totalSnippets,
    totalPages: Math.ceil(totalSnippets / limit),
    currentPage: page,
    snippets,
  });
});
