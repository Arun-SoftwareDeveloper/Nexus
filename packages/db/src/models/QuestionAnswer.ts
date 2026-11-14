import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestionAnswer extends Document {
  productId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  askedBy: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: Date;
  status: 'pending' | 'answered' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionAnswerSchema = new Schema<IQuestionAnswer>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    askedBy: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String },
    answeredBy: { type: String },
    answeredAt: { type: Date },
    status: { type: String, enum: ['pending', 'answered', 'rejected'], default: 'pending', index: true },
  },
  { timestamps: true }
);

export const QuestionAnswerModel =
  mongoose.models.QuestionAnswer ||
  mongoose.model<IQuestionAnswer>('QuestionAnswer', QuestionAnswerSchema);
