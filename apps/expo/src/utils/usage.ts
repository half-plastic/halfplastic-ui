import PostHog from 'posthog-react-native';

/** Set on EAS. A copy of the project has no key, and so counts nothing. */
const KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;

const posthog = KEY
  ? new PostHog(KEY, {
      host: 'https://us.i.posthog.com',
      disableGeoip: true,
      // The PostHog project is shared with other apps.
      before_send: (event) => event && { ...event, properties: { ...event.properties, project: 'halfplastic-ui' } },
    })
  : null;

type Events = {
  'animation opened': { animation: string; app: string };
  'filter used': { kind: string; filter: string };
  'link opened': { link: string };
};

export function count<E extends keyof Events>(event: E, about: Events[E]) {
  posthog?.capture(event, about);
}
