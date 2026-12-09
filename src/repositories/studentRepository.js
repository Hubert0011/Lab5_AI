const mongoose = require("mongoose");
const Student = require("../models/Student");

async function findAll(input = {}) {
  const { city, sortBy, order } = input;

  const filter = {};
  if (typeof city === "string" && city.trim()) {
    filter.city = city.trim();
  }

  const allowedSort = ["fullName", "city", "createdAt"];
  const sortField = allowedSort.includes(sortBy) ? sortBy : "fullName";
  const direction = order === "desc" ? -1 : 1;
  const sortSpec = { [sortField]: direction, _id: direction };

  const page = Math.max(Number(input.page) || 1, 1);
  const limit = Math.min(Math.max(Number(input.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Student.find(filter).sort(sortSpec).skip(skip).limit(limit),
    Student.countDocuments(filter)
  ]);

  return { items, total };
}

async function findById(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }
  return Student.findById(id);
}

async function create(data) {
  return Student.create(data);
}

async function update(id, data) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }
  return Student.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true
  });
}

async function remove(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }
  return Student.findByIdAndDelete(id);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};