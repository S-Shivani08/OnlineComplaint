const Officer = require('../models/officer.model');
const Complaint = require('../models/complaint.model');
const { sendOfficerAssignedEmail, sendStatusUpdatedEmail } = require('./emailService');
const { createNotification } = require('./notificationService');

/**
 * Automatically assigns an incoming or unassigned complaint to an officer
 * based on matching Department, Availability = true, and Least Workload.
 * 
 * @param {string} complaintId - The Mongoose ObjectId of the complaint to assign
 * @returns {Promise<object|null>} - Returns the assigned officer profile or null if assignment failed/was not possible
 */
const autoAssignComplaint = async (complaintId, assignerId = null) => {
  try {
    // 1. Fetch the complaint details (populate citizen details for notifications)
    const complaint = await Complaint.findById(complaintId).populate('user', 'name email');
    if (!complaint) {
      console.error(`[AutoAssign] Error: Complaint ${complaintId} not found.`);
      return null;
    }

    // If already assigned, skip auto-assignment
    if (complaint.assignedOfficer) {
      console.log(`[AutoAssign] Complaint ${complaint.complaintId} is already assigned.`);
      return null;
    }

    // 2. Find eligible officers:
    // - Must belong to the same department as the complaint
    // - Must be marked as available (availability: true)
    // - Sort by workload in ascending order (least workload first)
    const eligibleOfficer = await Officer.findOne({
      department: complaint.department,
      availability: true
    })
      .sort({ workload: 1, createdAt: 1 }) // Secondary sort by createdAt to distribute oldest first in case of a tie
      .populate('user', 'name email');

    // 3. If no officer is available, remain unassigned (status: PENDING)
    if (!eligibleOfficer) {
      console.warn(`[AutoAssign] No available officers found in department ${complaint.department} for complaint ${complaint.complaintId}.`);
      return null;
    }

    // 4. Assign the officer to the complaint
    complaint.assignedOfficer = eligibleOfficer.user._id;
    complaint.status = 'ASSIGNED';
    complaint.assignmentHistory.push({
      officer: eligibleOfficer.user._id,
      assignedBy: assignerId,
      action: assignerId ? 'ASSIGNED' : 'AUTO_ASSIGNED',
      note: `Automatically assigned to Officer ${eligibleOfficer.user.name} based on department availability and workload distribution.`,
      timestamp: new Date()
    });

    // Append to timeline log
    complaint.timeline.push({
      status: 'ASSIGNED',
      message: `Complaint automatically assigned to Officer ${eligibleOfficer.user.name} based on department availability and workload distribution.`,
      updatedBy: eligibleOfficer.user._id,
      timestamp: new Date()
    });

    // Save the updated complaint
    await complaint.save();

    await createNotification({
      userId: eligibleOfficer.user._id,
      type: 'COMPLAINT_ASSIGNED',
      title: `New assignment: ${complaint.complaintId}`,
      message: `You have been assigned complaint ${complaint.complaintId}.`,
      relatedComplaint: complaint._id
    });

    await createNotification({
      userId: complaint.user._id,
      type: 'COMPLAINT_STATUS_UPDATED',
      title: `Complaint assigned: ${complaint.complaintId}`,
      message: `Your complaint has been assigned to an officer for investigation.`,
      relatedComplaint: complaint._id
    });

    // 5. Link the complaint to the officer's list of assignments
    eligibleOfficer.assignedComplaints.push(complaint._id);
    
    // Save the officer. The pre-save hook in officer.model.js will automatically sync workload = assignedComplaints.length
    await eligibleOfficer.save();

    console.log(`[AutoAssign] Successfully assigned ${complaint.complaintId} to Officer ${eligibleOfficer.user.name} (Current Workload: ${eligibleOfficer.workload})`);

    // 6. Send notification emails asynchronously
    sendOfficerAssignedEmail(
      eligibleOfficer.user.email,
      eligibleOfficer.user.name,
      complaint.complaintId,
      complaint.title
    );

    sendStatusUpdatedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      'ASSIGNED',
      `Your complaint has been automatically assigned to Officer ${eligibleOfficer.user.name} from the department for investigation.`
    );

    return eligibleOfficer;
  } catch (error) {
    console.error(`[AutoAssign] Critical error occurred during auto-assignment: ${error.message}`);
    return null;
  }
};

module.exports = autoAssignComplaint;
