import { createSlice } from '@reduxjs/toolkit';
import type { Comment } from '../api-actions';
import { fetchCommentsAction, sendCommentAction } from '../api-actions';

type CommentsState = {
  comments: Comment[];
};

const initialState: CommentsState = {
  comments: [],
};

export const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentsAction.fulfilled, (state, action) => {
        state.comments = action.payload;
      })
      .addCase(sendCommentAction.fulfilled, (state, action) => {
        state.comments.push(action.payload);
      });
  },
});

export default commentsSlice.reducer;
