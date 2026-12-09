import mongoose, { Schema, Document } from 'mongoose';

export interface ISearchHistory extends Document {
  userId: mongoose.Types.ObjectId;
  query: string;
  searchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SearchHistorySchema = new Schema<ISearchHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    query: { type: String, required: true, trim: true },
    searchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

SearchHistorySchema.index({ userId: 1, searchedAt: -1 });

export const SearchHistoryModel =
  mongoose.models.SearchHistory || mongoose.model<ISearchHistory>('SearchHistory', SearchHistorySchema);
