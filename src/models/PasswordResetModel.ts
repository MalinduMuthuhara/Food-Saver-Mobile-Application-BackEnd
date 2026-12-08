import { Schema, model, Document, Types } from 'mongoose'

interface IPasswordReset extends Document {
    userId: Types.ObjectId
    otpHash: string
    attempts: number
    sentAt: Date
    expiresAt: Date
}

const passwordResetSchema = new Schema<IPasswordReset>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    otpHash: {
        type: String,
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    sentAt: {
        type: Date,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
})

passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const PasswordResetModel = model<IPasswordReset>('PasswordReset', passwordResetSchema)
export default PasswordResetModel