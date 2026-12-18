import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RichSummaryRenderer } from './RichSummaryRenderer';

describe('RichSummaryRenderer', () => {
  it('renders headings, lists, bold, italics, inline code, and clickable timestamps', () => {
    const onTimestampClick = vi.fn();
    const markdown = `## Overview
### Core Concept [01:15]
* **Bold item (02:30):** With *emphasized text* and \`npm test\`.
1. First step at 1:02:03`;

    render(
      <RichSummaryRenderer
        content={markdown}
        onTimestampClick={onTimestampClick}
        isDark={true}
      />
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Overview' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Bold item/).tagName).toBe('STRONG');
    expect(screen.getByText('emphasized text').tagName).toBe('EM');
    expect(screen.getByText('npm test').tagName).toBe('CODE');

    fireEvent.click(screen.getByRole('button', { name: '01:15' }));
    expect(onTimestampClick).toHaveBeenCalledWith(75, '01:15');

    fireEvent.click(screen.getByRole('button', { name: '02:30' }));
    expect(onTimestampClick).toHaveBeenCalledWith(150, '02:30');

    fireEvent.click(screen.getByRole('button', { name: '1:02:03' }));
    expect(onTimestampClick).toHaveBeenCalledWith(3723, '1:02:03');
  });

  it('renders fenced code blocks without turning timestamps inside code into buttons', () => {
    const onTimestampClick = vi.fn();
    const markdown = `Before [00:30]

\`\`\`bash
# Timestamp [09:55] inside code should stay plain text
echo "hello"
\`\`\``;

    render(
      <RichSummaryRenderer
        content={markdown}
        onTimestampClick={onTimestampClick}
        isDark={false}
      />
    );

    expect(screen.getByText('bash')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '00:30' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '09:55' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Timestamp \[09:55\] inside code should stay plain text/)
    ).toBeInTheDocument();
  });
});
