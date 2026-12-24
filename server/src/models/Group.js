import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Member name is required'],
    trim: true,
    maxlength: [30, 'Member name can be at most 30 characters'],
  },
});

function namesAreUnique(members) {
  const names = members.map((member) => member.name?.toLowerCase());
  return new Set(names).size === names.length;
}

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: [50, 'Group name can be at most 50 characters'],
    },
    // Members only make sense inside a group, so they are embedded here
    // instead of having their own collection.
    members: {
      type: [memberSchema],
      validate: [
        { validator: (members) => members.length >= 2, message: 'A group needs at least 2 members' },
        { validator: (members) => members.length <= 20, message: 'A group can have at most 20 members' },
        { validator: namesAreUnique, message: 'Two members cannot have the same name' },
      ],
    },
  },
  { timestamps: true }
);

groupSchema.methods.hasMember = function hasMember(memberId) {
  return this.members.some((member) => member.id === String(memberId));
};

export default mongoose.model('Group', groupSchema);
