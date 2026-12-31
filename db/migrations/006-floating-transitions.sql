INSERT INTO projects ("projectName", "projectDescription", "projectImage", "projectDate",
  "projectTechnologies", "projectType", "projectGithub", sections)
VALUES (
  'Floating Transitions',
  'A JavaScript package that floats elements between layouts when you change pages or filter a list. I pulled it out of my portfolio so I could use it on other sites as well.',
  '/projectImages/floating-transitions.png', 'Dec 2026',
  ARRAY['JavaScript', 'CSS'], 'Packages & Experiments',
  'https://github.com/ThiccTapeman/floating-transitions',
  $article$[
    {
      "id": "loader", "type": "text", "layout": "wide",
      "title": "It started as a page loader",
      "body": "I was playing around with the idea of having everything on the page float up, change into whatever was supposed to be on the next page and then fall back into place.\n\nWhich is fairly straightforward if you have, say, three buttons and you know where all three are going. I had a big picture of a game on one page and a bunch of filters on the other. Where exactly does the picture go?"
    },
    {
      "id": "swap", "type": "text", "layout": "wide",
      "title": "Moving things around",
      "body": "I ended up splitting it into three parts. Lift everything up, swap the content while it's floating and let it land. The nice thing about that is I can start moving things before I even know where they're going. Once the next page has rendered I can measure where everything ended up and work backwards from there.\n\nOne of the sillier issues was removing letters from a paragraph. Take enough letters off the end of a line and suddenly the first word on the next line fits. So now I'm animating a paragraph that's also rearranging itself. I ended up keeping the invisible part of the text around so it still takes up the same amount of space."
    },
    {
      "id": "filters", "type": "text", "layout": "wide",
      "title": "Then I got to the project filters",
      "body": "Clicking a filter does pretty much the same thing. You have a bunch of projects, you click a button and some of them disappear or move. I'd already written the animation for that. I just needed it to leave the rest of the page alone.\n\nSo I gave the loader a container to work within. The portfolio handles which projects to show and tells the loader when they're in place. I ended up using it for the menu as well, at which point I figured I might as well pull the whole thing out into its own package."
    }
  ]$article$::jsonb
);
