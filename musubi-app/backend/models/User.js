import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    firstName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },

    lastName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254
    },

    passwordHash: {
        type: String,
        select: false,
        required: function () {
            return this.isVerified;
        }
    },

    avatar: {
        type: String,
        default: null
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    activationTokenHash: {
        type: String,
        select: false
    },

    activationTokenExpires: {
        type: Date,
        select: false
    },

    resetTokenHash: {
        type: String,
        select: false
    },

    resetTokenExpires: {
        type: Date,
        select: false
    },

    sessionVersion: {
        type: Number,
        default: 0,
        select: false
    }

}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;
