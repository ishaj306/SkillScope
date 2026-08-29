"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SKILL_NAMES, normalizeSkill } from "@/lib/skills/taxonomy";

interface SkillInputProps {
  value: string[];
  onChange: (skills: string[]) => void;
}

/** Tag-style skill entry with taxonomy autocomplete + normalization. */
export function SkillInput({ value, onChange }: SkillInputProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q) return [];
    return SKILL_NAMES.filter(
      (s) => s.toLowerCase().includes(q) && !value.includes(s),
    ).slice(0, 6);
  }, [text, value]);

  const add = (raw: string) => {
    const canonical = normalizeSkill(raw) ?? SKILL_NAMES.find((s) => s.toLowerCase() === raw.trim().toLowerCase());
    if (canonical && !value.includes(canonical)) {
      onChange([...value, canonical]);
    }
    setText("");
    inputRef.current?.focus();
  };

  const remove = (skill: string) => onChange(value.filter((s) => s !== skill));

  return (
    <div className="space-y-3">
      <div className="relative">
        <Input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (text.trim()) add(suggestions[0] ?? text);
            }
          }}
          placeholder="Type a skill and press Enter (e.g. Java, Spring Boot)…"
          aria-label="Add a skill"
        />
        {suggestions.length > 0 && (
          <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border bg-card shadow-md">
            {suggestions.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => add(s)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-secondary"
                >
                  <Plus className="size-3.5 text-muted-foreground" />
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1 py-1 pl-2.5 pr-1">
              {skill}
              <button
                type="button"
                onClick={() => remove(skill)}
                aria-label={`Remove ${skill}`}
                className="rounded-full p-0.5 hover:bg-background"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No skills added yet.</p>
      )}
    </div>
  );
}
