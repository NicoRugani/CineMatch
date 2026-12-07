export default function LikeLabel({ liked, label = liked ? "Liked" : "Like" }: {
  liked: boolean;
  label?: string;
}) {
  return (
    <span className="like-label">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"
        fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.6 4.9a5.1 5.1 0 0 0-7.2 0L12 6.3l-1.4-1.4a5.1 5.1 0 0 0-7.2 7.2L12 21l8.6-8.9a5.1 5.1 0 0 0 0-7.2Z" />
      </svg>
      {label}
    </span>
  );
}
