const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A complaint must belong to a user']
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'A complaint must be categorized under a department']
    },
    complaintType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ComplaintType',
      required: [true, 'A complaint must have a complaint type']
    },
    title: {
      type: String,
      required: [true, 'Please provide a complaint title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      minlength: [5, 'Title must be at least 5 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description of the complaint'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    location: {
      address: {
        type: String,
        required: [true, 'Please provide a location address for the complaint'],
        trim: true,
        maxlength: [200, 'Address cannot exceed 200 characters']
      },
      city: {
        type: String,
        trim: true,
        maxlength: [60, 'City cannot exceed 60 characters']
      },
      state: {
        type: String,
        trim: true,
        maxlength: [60, 'State cannot exceed 60 characters']
      },
      postalCode: {
        type: String,
        trim: true,
        maxlength: [20, 'Postal code cannot exceed 20 characters']
      }
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    images: [
      {
        type: String // Cloudinary or storage URL
      }
    ],
    documents: [
      {
        type: String // File attachment URL
      }
    ],
    priority: {
      type: String,
      enum: {
        values: ['LOW', 'MEDIUM', 'HIGH'],
        message: '{VALUE} is not a valid priority level. Choose from: LOW, MEDIUM, HIGH'
      },
      default: 'MEDIUM'
    },
    status: {
      type: String,
      enum: {
        values: [
          'PENDING', 
          'VERIFIED', 
          'ASSIGNED', 
          'FIELD_VISIT_SCHEDULED', 
          'INSPECTION_COMPLETED', 
          'WORK_IN_PROGRESS', 
          'RESOLVED', 
          'CLOSED',
          'REJECTED'
        ],
        message: '{VALUE} is not a valid status'
      },
      default: 'PENDING'
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    timeline: [timelineSchema], // Dynamic timeline tracking actions
    assignmentHistory: [
      {
        officer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        assignedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null
        },
        action: {
          type: String,
          enum: ['AUTO_ASSIGNED', 'ASSIGNED', 'REASSIGNED'],
          required: true
        },
        note: {
          type: String,
          trim: true
        },
        timestamp: {
          type: Date,
          default: Date.now
        }
      }
    ],
    resolvedDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true // Automatically generates 'createdAt' and 'updatedAt'
  }
);

// Pre-validate hook to generate a unique readable Complaint ID if not present
complaintSchema.pre('validate', function (next) {
  if (!this.complaintId) {
    const prefix = 'COMP';
    const uniqueNumber = Math.floor(100000 + Math.random() * 900000); // 6-digit random number
    const timestamp = Date.now().toString().slice(-4); // Last 4 digits of timestamp
    this.complaintId = `${prefix}-${uniqueNumber}-${timestamp}`;
  }
  next();
});

// Middleware to automatically set timeline on new complaints
complaintSchema.pre('save', function (next) {
  if (this.isNew) {
    this.timeline.push({
      status: 'PENDING',
      message: 'Complaint submitted and is awaiting department review.',
      updatedBy: this.user,
      timestamp: new Date()
    });
  }
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
