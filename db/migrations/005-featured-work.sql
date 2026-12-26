CREATE TABLE featured_work (
  id serial PRIMARY KEY,
  "projectId" integer CONSTRAINT featured_work_project_fkey REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  label text NOT NULL DEFAULT '',
  technologies text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  "projectImage" text NOT NULL DEFAULT '',
  "primaryUrl" text NOT NULL DEFAULT '',
  "primaryLabel" text NOT NULL DEFAULT '',
  "secondaryUrl" text NOT NULL DEFAULT '',
  "secondaryLabel" text NOT NULL DEFAULT '',
  highlight text NOT NULL DEFAULT '',
  "highlightCaption" text NOT NULL DEFAULT '',
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  position integer NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 100000),
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ("projectId" IS NOT NULL OR (length(trim(title)) > 0 AND length(trim(description)) > 0))
);
CREATE INDEX featured_work_project ON featured_work ("projectId");

-- Seed the approved preview once, without modifying existing project records.
-- Resolve the project by its URL or name, never assume a database ID.
INSERT INTO featured_work ("projectId", label, technologies, description, "primaryLabel", "secondaryUrl", "secondaryLabel", highlight, "highlightCaption", position)
SELECT id, 'Team project', ARRAY['Unity', 'C#'], 'A puzzle platformer where your past selves become part of the puzzle. I implemented the rewind and freeze mechanics and collaborated with a game jam team through GitHub.',
  'Play the game', 'https://github.com/ThiccTapeman/jamegam-50/pull/34', 'Team pull request', '9th / 96', 'Mini Jame Gam #50', 0
FROM projects
WHERE "projectHomepage" = 'https://thicctapeman.itch.io/mea-culpa' OR lower("projectName") = 'mea culpa'
ORDER BY CASE WHEN "projectHomepage" = 'https://thicctapeman.itch.io/mea-culpa' THEN 0 ELSE 1 END, id LIMIT 1;

INSERT INTO featured_work (title, label, technologies, description, "primaryUrl", "primaryLabel", evidence, position) VALUES (
  'Create', 'Open source', ARRAY['Java', 'Minecraft'], 'I submitted two fixes to Create, a Minecraft automation mod. One improves item-use tracking for Copycat materials and the other limits ingredient allocation to the requested craft count.',
  'https://github.com/Creators-of-Create/Create', 'View repository',
  '[{"label":"PR #10903","title":"Fix item-use statistics","url":"https://github.com/Creators-of-Create/Create/pull/10903","status":"Submitted"},{"label":"PR #10904","title":"Limit ingredient allocation","url":"https://github.com/Creators-of-Create/Create/pull/10904","status":"Submitted"}]'::jsonb, 1
);
