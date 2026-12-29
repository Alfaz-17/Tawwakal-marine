/**
 * Deployment-level indexing guard so staging/preview environments never get indexed
 * while live production remains indexable unless DISABLE_INDEXING='true'.
 */
export function isIndexableDeployment(): boolean {
  if (process.env.DISABLE_INDEXING === 'true') return false;
  if (process.env.VERCEL_ENV === 'preview') return false;
  return true;
}

export function buildRobotsMetadata(allowIndex = true) {
  const liveDeployment = isIndexableDeployment();
  const index = Boolean(allowIndex && liveDeployment);
  return {
    index,
    follow: liveDeployment,
    googleBot: {
      index,
      follow: liveDeployment,
      'max-image-preview': 'large' as const,
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  };
}
