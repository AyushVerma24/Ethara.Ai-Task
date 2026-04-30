const Project = require('../models/Project');
const User = require('../models/User');

const getProjects = async (req, res) => {
  try {
    const query = req.user.role === 'Admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { members: req.user._id }] };
    const projects = await Project.find(query)
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .sort('-createdAt');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProject = async (req, res) => {
  const { name, description, memberEmails } = req.body;
  if (!name) return res.status(400).json({ message: 'Project name is required' });

  try {
    let members = [];
    if (memberEmails?.length) {
      const users = await User.find({ email: { $in: memberEmails } });
      members = users.map(u => u._id);
    }
    const project = await Project.create({
      name, description, owner: req.user._id, members,
    });
    await project.populate('owner', 'name email');
    await project.populate('members', 'name email');
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(m => m._id.equals(req.user._id));
    const isOwner = project.owner._id.equals(req.user._id);
    if (!isMember && !isOwner && req.user.role !== 'Admin')
      return res.status(403).json({ message: 'Access denied' });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!project.owner.equals(req.user._id) && req.user.role !== 'Admin')
      return res.status(403).json({ message: 'Only owner or admin can update' });

    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('owner', 'name email').populate('members', 'name email');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!project.owner.equals(req.user._id) && req.user.role !== 'Admin')
      return res.status(403).json({ message: 'Only owner or admin can delete' });

    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProjects, createProject, getProjectById, updateProject, deleteProject };