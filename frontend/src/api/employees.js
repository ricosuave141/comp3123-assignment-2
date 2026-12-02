import api from './client';

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];

// Build multipart/form-data so a profile picture can be sent with the fields.
function toFormData(values, file, removePicture) {
  const fd = new FormData();
  FIELDS.forEach((f) => {
    if (values[f] !== undefined && values[f] !== null) fd.append(f, values[f]);
  });
  if (file) fd.append('profile_picture', file);
  if (removePicture) fd.append('remove_picture', 'true');
  return fd;
}

export const getEmployees = () => api.get('/emp/employees').then((r) => r.data);

export const searchEmployees = ({ department, position }, signal) => {
  const params = {};
  if (department?.trim()) params.department = department.trim();
  if (position?.trim()) params.position = position.trim();
  return api.get('/emp/employees/search', { params, signal }).then((r) => r.data);
};

export const getEmployee = (id) => api.get(`/emp/employees/${id}`).then((r) => r.data);

export const createEmployee = (values, file) =>
  api.post('/emp/employees', toFormData(values, file)).then((r) => r.data);

export const updateEmployee = (id, values, file, removePicture) =>
  api.put(`/emp/employees/${id}`, toFormData(values, file, removePicture)).then((r) => r.data);

export const deleteEmployee = (id) => api.delete('/emp/employees', { params: { eid: id } });
