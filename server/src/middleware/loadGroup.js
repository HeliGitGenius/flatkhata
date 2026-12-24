import Group from '../models/Group.js';
import HttpError from '../utils/HttpError.js';

// Runs for every route that has :groupId, so the controllers can
// use req.group without checking whether the group exists.
export async function loadGroup(req, res, next) {
  const group = await Group.findById(req.params.groupId);
  if (!group) throw new HttpError(404, 'Group not found');

  req.group = group;
  next();
}
