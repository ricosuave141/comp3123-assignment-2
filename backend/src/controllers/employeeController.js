const Employee = require('../models/Employee');
const ApiError = require('../utils/ApiError');
const { removeUploadedFile } = require('../middleware/upload');

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];

function pick(body) {
  const out = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined && body[f] !== '') out[f] = body[f];
  });
  return out;
}

// Escape regex special characters so user input is matched literally.
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Ownership: every query includes owner = authenticated user. A record belonging to
// someone else is reported as 404 so its existence isn't revealed.
async function findOwned(eid, userId) {
  const emp = await Employee.findOne({ _id: eid, owner: userId });
  if (!emp) throw new ApiError(404, 'Employee not found');
  return emp;
}

exports.list = async (req, res, next) => {
  try {
    const employees = await Employee.find({ owner: req.user.id }).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { department, position } = req.query;
    const filter = { owner: req.user.id };
    if (department) filter.department = { $regex: escapeRegex(department.trim()), $options: 'i' };
    if (position) filter.position = { $regex: escapeRegex(position.trim()), $options: 'i' };
    const employees = await Employee.find(filter).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (req.file) data.profile_picture = `/uploads/${req.file.filename}`;
    const emp = await Employee.create({ ...data, owner: req.user.id });
    res.status(201).json({ message: 'Employee created successfully.', employee_id: emp._id, employee: emp });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const emp = await findOwned(req.params.eid, req.user.id);
    res.status(200).json(emp);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const emp = await findOwned(req.params.eid, req.user.id);
    const oldPicture = emp.profile_picture;
    Object.assign(emp, pick(req.body));
    if (req.file) emp.profile_picture = `/uploads/${req.file.filename}`;
    else if (req.body.remove_picture === 'true') emp.profile_picture = null;
    await emp.save();
    if (oldPicture && oldPicture !== emp.profile_picture) removeUploadedFile(oldPicture);
    res.status(200).json({ message: 'Employee details updated successfully.', employee: emp });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const emp = await findOwned(req.query.eid, req.user.id);
    await emp.deleteOne();
    removeUploadedFile(emp.profile_picture);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
