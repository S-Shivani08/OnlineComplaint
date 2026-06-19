const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A notification must belong to a user']
    },
    type: {
      type: String,
      enum: ['COMPLAINT_SUBMITTED', 'COMPLAINT_ASSIGNED', 'COMPLAINT_STATUS_UPDATED', 'COMPLAINT_RESOLVED', 'PASSWORD_RESET_REQUESTED', 'PASSWORD_RESET_COMPLETED'],
      required: [true, 'A notification type is required']
    },
    title: {
      type: String,
      required: [true, 'Notification title is required']
    },
    message: {
      type: String,
      default: ''
    },
    relatedComplaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint'
    },
    isRead: {
      type: Boolean,
      default: false
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
