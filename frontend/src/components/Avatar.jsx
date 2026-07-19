import { API_BASE_URL } from "../api/client";

function getInitials(name = "") {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

export default function Avatar({ name, avatarUrl, size = "md" }) {
  const sizeClasses = size === "lg" ? "w-24 h-24 text-2xl border-4" : "w-8 h-8 text-xs border-2";
  const resolvedUrl = avatarUrl
    ? (avatarUrl.startsWith("http") ? avatarUrl : `${API_BASE_URL}${avatarUrl}`)
    : null;

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt="Profile"
        className={`${sizeClasses} rounded-full object-cover border-white dark:border-surface-dark shadow-sm`}
      />
    );
  }

  return (
    <span
      className={`${sizeClasses} rounded-full flex items-center justify-center font-bold text-navy shrink-0 border-white dark:border-surface-dark shadow-sm`}
      style={{ background: "linear-gradient(135deg, #F4C878, #C7872A)" }}
    >
      {getInitials(name)}
    </span>
  );
}
