const mongoose = require('mongoose');

const complaintTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a complaint type name'],
      unique: true,
      trim: true,
      maxlength: [100, 'Complaint type name cannot exceed 100 characters'],
      minlength: [3, 'Complaint type name must be at least 3 characters']
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'A complaint type must be assigned to a department']
    },
    description: {
      type: String,
      required: [true, 'Please provide a description for this complaint type'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    }
  },
  {
    timestamps: true // Automatically tracks 'createdAt' and 'updatedAt'
  }
);

const ComplaintType = mongoose.model('ComplaintType', complaintTypeSchema);

module.exports = ComplaintType;
