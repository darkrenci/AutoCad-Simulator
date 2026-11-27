import { AutoCADTool, AutoCADVariation, ToolCategory, UserAccount } from '../types/cad';

export interface ValidationResult {
  isValid: boolean;
  errors: { [key: string]: string };
}

/**
 * Validates registration and login credentials.
 */
export function validateCredentials(
  email: string,
  password: string,
  isRegister: boolean,
  confirmPassword?: string,
  existingUsers: UserAccount[] = []
): ValidationResult {
  const errors: { [key: string]: string } = {};

  const trimmedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmedEmail) {
    errors.email = 'Email address is required';
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address';
  } else if (isRegister) {
    const duplicate = existingUsers.some(
      (u) => u.email.toLowerCase() === trimmedEmail
    );
    if (duplicate) {
      errors.email = 'An account with this email address already exists';
    }
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (isRegister && password.length < 6) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (isRegister) {
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Searches tools and variations by keyword, alias, or command.
 */
export function searchTools(query: string, tools: AutoCADTool[]): AutoCADTool[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return tools;

  // For very short queries (1-2 chars, e.g. "C", "L", "TR"), prioritize alias and command prefix
  if (clean.length <= 2) {
    return tools.filter((tool) => {
      const matchAlias = tool.alias.toLowerCase() === clean;
      const matchCommandPrefix = tool.command.toLowerCase().startsWith(clean);
      const matchNamePrefix = tool.name.toLowerCase().startsWith(clean);
      const matchVariationCode = tool.variations.some(
        (v) => v.code.toLowerCase() === clean || v.commandAlias.toLowerCase() === clean
      );
      return matchAlias || matchCommandPrefix || matchNamePrefix || matchVariationCode;
    });
  }

  return tools.filter((tool) => {
    const matchName = tool.name.toLowerCase().includes(clean);
    const matchCommand = tool.command.toLowerCase().includes(clean);
    const matchAlias = tool.alias.toLowerCase() === clean;
    const matchCategory = tool.category.toLowerCase().includes(clean);
    const matchDesc = tool.shortDescription.toLowerCase().includes(clean);
    const matchVariation = tool.variations.some(
      (v) =>
        v.name.toLowerCase().includes(clean) ||
        v.code.toLowerCase().includes(clean) ||
        v.commandSyntax.toLowerCase().includes(clean)
    );

    return matchName || matchCommand || matchAlias || matchCategory || matchDesc || matchVariation;
  });
}

/**
 * Filters tools by category.
 */
export function filterToolsByCategory(
  tools: AutoCADTool[],
  category: ToolCategory | 'All'
): AutoCADTool[] {
  if (category === 'All') return tools;
  return tools.filter((tool) => tool.category === category);
}

/**
 * Parses user input in the AutoCAD command line.
 * Matches exact aliases, commands, or partial matches.
 */
export function parseCommandLine(
  input: string,
  tools: AutoCADTool[]
): { tool?: AutoCADTool; variation?: AutoCADVariation; message?: string } {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed) {
    return { message: 'Enter a valid command or alias' };
  }

  // Check exact alias match first (e.g. "C" -> Circle, "L" -> Line, "REC" -> Rectangle)
  for (const tool of tools) {
    if (tool.alias.toUpperCase() === trimmed) {
      return { tool, variation: tool.variations[0] };
    }
  }

  // Check exact command match (e.g. "CIRCLE", "LINE", "TRIM")
  for (const tool of tools) {
    if (tool.command.toUpperCase() === trimmed) {
      return { tool, variation: tool.variations[0] };
    }
  }

  // Check variation codes or commands (e.g. "2P", "XLINE", "PLINE", "TTR")
  for (const tool of tools) {
    for (const v of tool.variations) {
      if (
        v.code.toUpperCase() === trimmed ||
        v.commandAlias.toUpperCase() === trimmed ||
        v.commandSyntax.toUpperCase().includes(trimmed)
      ) {
        return { tool, variation: v };
      }
    }
  }

  // Prefix match on command name
  for (const tool of tools) {
    if (tool.command.toUpperCase().startsWith(trimmed)) {
      return { tool, variation: tool.variations[0] };
    }
  }

  return { message: `Unknown command "${input}". Press ? or browse ribbon.` };
}

/**
 * Calculates progress percentage given completed IDs and total available tutorials.
 */
export function calculateCourseProgress(
  completedIds: string[],
  totalTutorialsCount: number
): number {
  if (totalTutorialsCount <= 0) return 0;
  const pct = Math.round((completedIds.length / totalTutorialsCount) * 100);
  return Math.min(100, Math.max(0, pct));
}

/**
 * Computes next and previous navigation pairs across all tools and variations.
 */
export function getNextAndPrevTool(
  currentToolId: string,
  currentVariationId: string,
  tools: AutoCADTool[]
): {
  prev: { tool: AutoCADTool; variation: AutoCADVariation } | null;
  next: { tool: AutoCADTool; variation: AutoCADVariation } | null;
} {
  // Flatten all variations with parent tools in sequence
  const sequence: { tool: AutoCADTool; variation: AutoCADVariation }[] = [];
  for (const t of tools) {
    for (const v of t.variations) {
      sequence.push({ tool: t, variation: v });
    }
  }

  const currentIndex = sequence.findIndex(
    (item) => item.tool.id === currentToolId && item.variation.id === currentVariationId
  );

  if (currentIndex === -1) {
    return {
      prev: null,
      next: sequence.length > 0 ? sequence[0] : null,
    };
  }

  return {
    prev: currentIndex > 0 ? sequence[currentIndex - 1] : null,
    next: currentIndex < sequence.length - 1 ? sequence[currentIndex + 1] : null,
  };
}

/**
 * Formats AutoCAD coordinates for display in the status bar (e.g. "245.8321, 134.9012, 0.0000").
 */
export function formatCoordinates(x: number, y: number, z = 0): string {
  return `${x.toFixed(4)}, ${y.toFixed(4)}, ${z.toFixed(4)}`;
}
