const mongoose = require('mongoose');

const officerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'An officer profile must refer to a User'],
      unique: true // One-to-one relationship between a User and their Officer profile
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'An officer must be assigned to a department']
    },
    assignedComplaints: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint'
      }
    ],
    availability: {
      type: Boolean,
      default: true // True if the officer is active and accepting new complaints
    },
    workload: {
      type: Number,
      default: 0 // Number of active/unresolved complaints assigned to this officer
    }
  },
  {
    timestamps: true // Tracks profile creation and updates
  }
);

// Pre-save middleware to automatically update workload based on assignedComplaints count
officerSchema.pre('save', function (next) {
  if (this.isModified('assignedComplaints')) {
    this.workload = this.assignedComplaints.length;
  }
  next();
});

const Officer = mongoose.model('Officer', officerSchema);

module.exports = Officer;
