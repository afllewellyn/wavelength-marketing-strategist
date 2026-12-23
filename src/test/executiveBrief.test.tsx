import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Index from '@/pages/Index';
import { analyzeWebsite } from '@/lib/api/analysis';
import { briefFixture } from './briefFixture';

vi.mock('@/lib/api/analysis', () => ({ analyzeWebsite: vi.fn() }));

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

function submit() {
  fireEvent.change(screen.getByLabelText('Website URL *'), { target: { value: 'example.com' } });
  fireEvent.change(screen.getByLabelText('Product Description *'), { target: { value: 'Laboratory equipment for scientific research teams.' } });
  fireEvent.change(screen.getByLabelText('Brand Voice & Messaging Context (Optional)'), { target: { value: 'Clear and confident' } });
  fireEvent.click(screen.getByRole('button', { name: 'Analyze & Generate Strategy' }));
}

describe('Executive Brief flow', () => {
  it('opens a completed report, focuses it, and preserves inputs on Edit Inputs', async () => {
    vi.mocked(analyzeWebsite).mockResolvedValue(briefFixture);
    render(<Index />);
    submit();
    const heading = await screen.findByRole('heading', { name: 'Your executive brief.' });
    expect(heading).toHaveFocus();
    expect(screen.getByLabelText('Website URL *')).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'Copy Full Report' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Edit Inputs' }));
    expect(screen.getByLabelText('Website URL *')).toHaveValue('example.com');
    expect(screen.getByLabelText('Product Description *')).toHaveValue('Laboratory equipment for scientific research teams.');
    expect(screen.getByLabelText('Brand Voice & Messaging Context (Optional)')).toHaveValue('Clear and confident');
    fireEvent.click(screen.getByRole('button', { name: 'View Latest Brief' }));
    expect(screen.getByRole('heading', { name: 'Your executive brief.' })).toBeVisible();
    expect(analyzeWebsite).toHaveBeenCalledTimes(1);
  });

  it('keeps errors in the input view and retries the same analysis', async () => {
    vi.mocked(analyzeWebsite).mockReset().mockRejectedValueOnce(new Error('Temporary analysis failure')).mockResolvedValueOnce(briefFixture);
    render(<Index />);
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Temporary analysis failure');
    expect(screen.queryByRole('heading', { name: 'Your executive brief.' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    await screen.findByRole('heading', { name: 'Your executive brief.' });
    expect(vi.mocked(analyzeWebsite).mock.calls[1][0]).toEqual(vi.mocked(analyzeWebsite).mock.calls[0][0]);
  });

  it('does not let progress timers replace a completed brief', async () => {
    vi.useFakeTimers();
    vi.mocked(analyzeWebsite).mockReset().mockResolvedValue(briefFixture);
    render(<Index />);
    submit();
    await act(async () => {});
    expect(screen.getByRole('heading', { name: 'Your executive brief.' })).toBeVisible();
    await act(async () => { vi.advanceTimersByTime(10_000); });
    expect(screen.getByRole('heading', { name: 'Your executive brief.' })).toBeVisible();
  });
});
