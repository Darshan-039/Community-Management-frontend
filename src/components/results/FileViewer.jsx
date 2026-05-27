import { useState } from 'react';

/**
 * Shows a clickable image thumbnail (with lightbox) or a PDF link.
 * Works with Cloudinary URLs stored in uploadedFile.url
 */
export default function FileViewer({ uploadedFile }) {
  const [lightbox, setLightbox] = useState(false);

  // Nothing to show
  if (!uploadedFile?.url && !uploadedFile?.filename) return null;

  const url    = uploadedFile.url || '';
  const isPdf  = uploadedFile.mimetype === 'application/pdf';
  const name   = uploadedFile.originalName || uploadedFile.filename || 'file';

  if (!url) return null;

  if (isPdf) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 text-sm font-medium hover:bg-red-100 transition-colors"
      >
        <span className="text-lg">📄</span>
        <span className="truncate max-w-[140px]" title={name}>{name}</span>
        <span className="text-xs opacity-60 flex-shrink-0">↗</span>
      </a>
    );
  }

  return (
    <>
      {/* Thumbnail */}
      <button
        type="button"
        onClick={() => setLightbox(true)}
        className="group relative block w-16 h-16 rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 hover:border-primary-400 transition-colors flex-shrink-0"
        title="Click to view full image"
      >
        <img
          src={url}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        {/* Fallback if image fails */}
        <div className="hidden absolute inset-0 items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs text-center p-1">
          Failed to load
        </div>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 text-white text-xl transition-opacity">🔍</span>
        </div>
      </button>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(false)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setLightbox(false)}
              className="absolute -top-10 right-0 text-white/80 hover:text-white text-3xl font-bold leading-none"
            >
              ✕
            </button>

            <img
              src={url}
              alt={name}
              className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />

            {/* Actions */}
            <div className="flex gap-3 mt-4">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/90 text-slate-800 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-white transition-colors"
              >
                ↗ Open original
              </a>
              <a
                href={url}
                download={name}
                className="bg-primary-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-700 transition-colors"
              >
                ⬇ Download
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
