import Inquiry from "../models/Inquiry.js";
import Listing from "../models/Listing.js";
import mongoose from "mongoose";


export const createInquiry = async (req, res) => {
  console.log("🔥 UPDATED CONTROLLER RUNNING");

  try {
    const {
      property,
      name,
      email,
      phone,
      message,
      Arrival,
      Departure,
      Adults,
      Kids,
    } = req.body;

    if (!property) {
      return res.status(400).json({ error: "Property is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(property)) {
      return res.status(400).json({ error: "Invalid property ID" });
    }

    // Fetch property directly from Listing collection
    const listing = await Listing.findById(property).lean();

    console.log("LISTING FOUND:", !!listing);
    console.log("FULL LISTING:", JSON.stringify(listing, null, 2));

    if (!listing) {
      return res.status(404).json({ error: "Property not found" });
    }

    const propertyData = listing.property || {};

    const recipientEmails = [
      propertyData.email,
      propertyData.altEmail,
    ].filter(Boolean);

    console.log("PRIMARY EMAIL:", propertyData.email);
    console.log("ALTERNATE EMAIL:", propertyData.altEmail);
    console.log("RECIPIENT EMAILS:", recipientEmails);

    // Save inquiry
    const inquiry = await Inquiry.create({
      property,
      name,
      email,
      phone,
      message,
      Arrival,
      Departure,
      Adults,
      Kids,
    });

    return res.status(201).json({
      message: "Inquiry submitted successfully",
      inquiry: {
        ...inquiry.toObject(),
        property: {
          _id: listing._id,
          property: propertyData,
        },
      },
      recipientEmails,
    });

  } catch (err) {
    console.error("CREATE INQUIRY ERROR:", err);

    return res.status(500).json({
      error: err.message,
    });
  }
};


// ADMIN → GET ALL
export const getAllInquiries = async (req, res) => {
  const inquiries = await Inquiry.find()
    .populate("property")
    .sort({ createdAt: -1 });

  res.json(inquiries);
};

export const deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;

    const inquiry = await Inquiry.findById(id);

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found" });
    }

    await Inquiry.findByIdAndDelete(id);

    res.json({ message: "Inquiry deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: "Delete error" });
  }
};