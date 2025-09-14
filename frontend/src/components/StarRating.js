import React from 'react';

const StarRating = ({ rating, onRatingChange, readonly = false }) => {
  const stars = [1, 2, 3, 4, 5];

  const handleStarClick = (starValue) => {
    if (!readonly && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  return (
    <div className="rating-stars">
      {stars.map(star => (
        <span
          key={star}
          className={`star ${star <= rating ? 'filled' : 'empty'} ${!readonly ? 'clickable' : ''}`}
          onClick={() => handleStarClick(star)}
          style={{
            cursor: readonly ? 'default' : 'pointer',
            fontSize: '1.2rem',
            color: star <= rating ? '#ffc107' : '#e4e5e9',
            marginRight: '2px'
          }}
        >
          ★
        </span>
      ))}
      {rating > 0 && (
        <span className="ms-2 text-muted">
          ({rating}/5)
        </span>
      )}
    </div>
  );
};

export default StarRating;