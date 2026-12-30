import mongoose from "mongoose";

const { Schema } = mongoose;

const timelineEntrySchema = new Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 1000
    },
    author: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  { _id: true }
);

const incidentSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 4000
    },
    service: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    severity: {
      type: String,
      required: true,
      enum: ["SEV1", "SEV2", "SEV3", "SEV4"]
    },
    status: {
      type: String,
      required: true,
      enum: ["open", "investigating", "mitigated", "resolved"],
      default: "open"
    },
    rootCause: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: ""
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    resolutionMinutes: {
      type: Number,
      min: 0,
      default: null
    },
    timeline: {
      type: [timelineEntrySchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ service: 1, status: 1 });
incidentSchema.index({ title: "text", description: "text", service: "text" });

export const Incident = mongoose.model("Incident", incidentSchema);
