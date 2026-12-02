const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    position: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    date_of_joining: { type: Date, required: true },
    department: { type: String, required: true, trim: true },
    profile_picture: { type: String, default: null }, // e.g. /uploads/<uuid>.png
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// An email is unique per owner (two users may each have an employee with the same email).
employeeSchema.index({ owner: 1, email: 1 }, { unique: true });

employeeSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.employee_id = ret._id;
    delete ret.__v;
    delete ret.owner;
    return ret;
  },
});

module.exports = mongoose.model('Employee', employeeSchema);
