import type { Project } from "../types";

const img = (name: string) => `/img/p/newsdaytv-${name}.webp`;

/**
 * DRAFT, 1 Jan 2027. The facts are Anthony's; the screenshots are the live site on that day.
 *  - 2023 is his call ("go with 2023"). Current (Dec 2025) dates the streaming service's launch to
 *    2023; he left Newsday in April 2023.
 *  - The phone layout is his: "i did phone as well, fully responsive".
 *  - The looping preview is the clip that plays when you hover a thumbnail, not the video at the top.
 *  - TV apps, checked that day: Newsday's App Store listing includes Apple TV, and Google Play has a
 *    "Newsday TV" app for the big screen. A Roku channel existed in 2017; no current Roku or Fire TV
 *    listing was found. He does not recall which platforms.
 *  - He does not have the files of the design variations.
 *  - The living-room pictures are drawn, not photographed: assets/newsdaytv-tv/ holds the five options
 *    and, under source/, the file that draws them.
 *  - His picks, 1 Jan 2027, by their numbers in the screenshot library (assets/game-shots-src/newsdaytv):
 *    02 is the lead and `hero`, 07 the two rows, 13 the video page. The evening living room closing
 *    the page is my placement, not his.
 */
export const newsdaytv: Project = {
  slug: "newsdaytv",
  name: "NewsdayTV",
  category: "design",
  kind: "Streaming site",
  status: "live",
  started: 2023,
  ended: 2023,
  facts: [
    { label: "Role", value: "Design and the front-end code" },
    { label: "Team", value: "Newsday's developers, on interactions and media loading" },
    { label: "Screens", value: "Desktop, phone and TV apps" },
  ],
  line: "Newsday's streaming site for video news, built from scratch. I designed it and coded the front end.",
  hero: "/img/p/newsdaytv.webp",
  tags: ["Streaming", "Video", "Front-end"],
  body: [
    {
      image: img("home-anchor"),
      alt: "The top of the NewsdayTV home page. Under a Streaming Now label a news anchor is on screen beside a photo of a hospital's first baby of 2027, with a large white headline, a short line and Watch Now and More Info buttons over the video at the lower left.",
      caption: "The top of the home page. The headline sits on the video, over a dark gradient. Every screenshot here is the live site.",
    },
    "NewsdayTV is Newsday's streaming site. The newsroom's video lives there, from the day's clips to investigations and full series, and you browse it the way you browse Netflix or Disney+. I wanted it to feel familiar to anyone who uses those.",
    "It was built from scratch and is fully responsive. I designed it, the phone version included, through many variations, and coded the front end. Newsday's developers helped with the interactions and with loading the media on the back end.",
    { heading: "A preview when you hover" },
    "Hover a thumbnail and the card grows a little while a muted preview of the video loops in place of the still. The hard part is keeping the preview visible and the headline readable at the same time. Where a headline sits on top of a picture, at the top of the page and on the phone's tiles, a gradient from black to transparent goes behind the words. That is the usual answer.",
    {
      image: img("hover"),
      alt: "The Feed Me row on NewsdayTV with five video tiles. The second tile is slightly larger than the others and shows a moving frame from its video, two people talking at a restaurant table, in place of its still picture.",
      caption: "The second tile is under the pointer. It has grown a little and its preview is playing.",
    },
    { heading: "Thumbnails in more than one shape" },
    "The pictures don't come in one shape. A daily story is a wide frame from its video. A series has tall poster art. On a phone the story tiles stand upright and the headline moves onto the picture. Handling those different aspect ratios was one of the particular problems of this project.",
    {
      image: img("series"),
      alt: "The Exclusive Series and More row on NewsdayTV: five tall posters for Newsday video series, each with its own title art, and the name of the series under each one.",
      caption: "Series get tall poster art.",
    },
    {
      image: img("phone-home"),
      alt: "NewsdayTV on a phone: the Streaming Now video with its headline, a summary and Watch and Read buttons, then the start of the Top Stories row.",
      device: "phone",
      more: [
        {
          image: img("phone-rails"),
          alt: "Two rows on a phone, Out East with Doug Geed and Long Island Life. Each is a row of upright tiles with the headline and Watch and Read buttons over the picture.",
        },
        {
          image: img("phone-series"),
          alt: "The Exclusive Series and More row on a phone: two tall series posters with their names underneath.",
        },
      ],
      caption: "On a phone. The story tiles stand upright and the headline sits on the picture.",
    },
    { heading: "Rows that scroll sideways" },
    "Each section is a row that scrolls sideways, and how best to handle those rows was one of the challenges. The last tile in view is cut off so you can tell there is more, and an arrow at the edge moves the row along.",
    {
      image: img("rows-health-reporters"),
      alt: "Two rows of the NewsdayTV home page. Your Health has four wide video tiles, each with a running time, a headline and Watch Now and More Info buttons, and a fifth tile cut off at the right edge beside an arrow. Under it, Our Reporters is a row of tall portraits.",
      caption: "Two rows. A red rule and a label start each one. Story tiles carry a running time, a headline and two buttons; the reporters are tall portraits.",
    },
    "Every tile has two buttons, Watch Now and More Info. I most likely did that so nobody has to click twice to play a video, which is what happens when Play is tucked inside More Info. It feels clunky to me now, and I would revisit it with new research.",
    "The Watchlist is there for people who scroll through and flag everything they want to watch.",
    { heading: "Playback and the big screen" },
    "Back and menu navigation had to be worked out. I researched the key commands people use for playback and hooked up all of them. Then there was the streaming side: resolution, buffering, how the media loads. The developers and I worked through those together.",
    {
      image: img("watch-feed-me"),
      alt: "A NewsdayTV video page. A Feed Me story about a Christmas croquembouche fills the player, with the show's lower third and a closed caption over the picture, play, volume, time, share, captions, quality and full screen controls along its bottom edge, and Back and Add to watchlist links above the video's title.",
      caption: "A video page, with closed captions on. The player takes the whole width, and Back and Add to watchlist sit under it.",
    },
    "It was also ported to TV apps, Apple TV and Google TV among them, so you can watch it on the big screen.",
    {
      image: img("tv"),
      alt: "A dark living room at night. A wall-mounted TV over a low walnut console shows the NewsdayTV home screen, a floor lamp is lit at the right, and the back of a sofa sits in front.",
      caption: "The home screen on a living-room TV. The room is a mock-up; the screen is the live site.",
    },
  ],
  links: [{ label: "tv.newsday.com", href: "https://tv.newsday.com/" }],
};
