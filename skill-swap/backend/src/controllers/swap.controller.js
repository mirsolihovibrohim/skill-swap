import asyncHandler from '../utils/asyncHandler.js';
import * as swapService from '../services/swap.service.js';

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ swap: await swapService.createSwap(req.user.id, req.body) });
});
export const list = asyncHandler(async (req, res) => {
  res.json({ swaps: await swapService.listSwaps(req.user.id) });
});
export const respond = asyncHandler(async (req, res) => {
  res.json({ swap: await swapService.respond(req.user.id, req.params.id, req.body.status) });
});
export const messages = asyncHandler(async (req, res) => {
  res.json({ messages: await swapService.getMessages(req.user.id, req.params.id) });
});
export const send = asyncHandler(async (req, res) => {
  res.status(201).json({ message: await swapService.sendMessage(req.user.id, req.params.id, req.body.text) });
});