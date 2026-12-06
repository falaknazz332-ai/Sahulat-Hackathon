const Provider = require("../models/Provider");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");
const notify = require("../utils/notify");
const { uploadToCloudinary } = require("../utils/upload");
const { norm } = require("../utils/constants");

// Provider applies (multipart/form-data, field name: documents)
const apply = asyncHandler(async (req, res) => {
  const { category, areas, baseRate, bio } = req.body;
  if (!category) throw new HttpError(400, "Category is required");
  if (!req.files || req.files.length === 0) throw new HttpError(400, "Upload at least one document");

  const existing = await Provider.findOne({ user: req.user.id });
  if (existing && existing.status !== "rejected") {
    throw new HttpError(409, `You already have a ${existing.status} application`);
  }

  const uploaded = await Promise.all(
    req.files.map((f) => uploadToCloudinary(f, `sahulat/providers/${req.user.id}`))
  );
  const documents = uploaded.map((u, i) => ({
    name: req.files[i].originalname,
    url: u.secure_url,
    publicId: u.public_id,
  }));

  const areaList = (Array.isArray(areas) ? areas : String(areas || "").split(",")).map(norm).filter(Boolean);
  const data = { category, areas: areaList, baseRate: Number(baseRate) || 0, bio, documents, status: "pending", rejectionReason: undefined };

  const provider = existing
    ? await Provider.findByIdAndUpdate(existing._id, data, { new: true })
    : await Provider.create({ user: req.user.id, ...data });

  res.status(201).json({ message: "Application submitted", provider });
});

const getMyProfile = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user.id });
  if (!provider) throw new HttpError(404, "No application found");
  res.json({ provider });
});

// Customers browse VERIFIED providers only (verified badge = verified: true)
const listVerified = asyncHandler(async (req, res) => {
  const q = { status: "verified" };
  if (req.query.category) q.category = req.query.category;
  if (req.query.area) q.areas = norm(req.query.area);

  const providers = await Provider.find(q)
    .populate("user", "name")
    .select("user category areas baseRate bio");

  res.json({
    providers: providers.map((p) => ({ ...p.toObject(), verified: true })),
  });
});

// Admin: list applications
const adminList = asyncHandler(async (req, res) => {
  const q = req.query.status ? { status: req.query.status } : {};
  const providers = await Provider.find(q).populate("user", "name email").sort("-createdAt");
  res.json({ providers });
});

const review = (decision) =>
  asyncHandler(async (req, res) => {
    const provider = await Provider.findById(req.params.id);
    if (!provider) throw new HttpError(404, "Provider not found");

    if (decision === "rejected" && !req.body.reason) throw new HttpError(400, "A rejection reason is required");

    provider.status = decision;
    provider.rejectionReason = decision === "rejected" ? req.body.reason : undefined;
    provider.reviewedBy = req.user.id;
    provider.reviewedAt = new Date();
    await provider.save();

    await notify(provider.user, {
      type: "provider-review",
      title: decision === "verified" ? "You are verified" : "Application rejected",
      message: decision === "verified" ? "You can now accept jobs." : provider.rejectionReason,
    });

    res.json({ message: `Provider ${decision}`, provider });
  });

module.exports = { apply, getMyProfile, listVerified, adminList, verify: review("verified"), reject: review("rejected") };
