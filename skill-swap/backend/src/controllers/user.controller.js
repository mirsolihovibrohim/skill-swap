import asyncHandler from '../utils/asyncHandler.js';
import * as userService from '../services/user.service.js';

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: await userService.getById(req.user.id) });
});

export const updateMe = asyncHandler(async (req, res) => {
  res.json({ user: await userService.updateProfile(req.user.id, req.body) });
});

export const addSkill = asyncHandler(async (req, res) => {
  res.status(201).json({ user: await userService.addSkill(req.user.id, req.body) });
});

export const removeSkill = asyncHandler(async (req, res) => {
  res.json({ user: await userService.removeSkill(req.user.id, req.params.skillId) });
});

export const search = asyncHandler(async (req, res) => {
  res.json(await userService.searchUsers(req.user.id, req.query));
});