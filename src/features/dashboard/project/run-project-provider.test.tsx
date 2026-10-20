// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@trigger.dev/react-hooks', () => ({
  useRealtimeRunsWithTag: vi.fn(),
}))

import { useRealtimeRunsWithTag } from '@trigger.dev/react-hooks'

import { ProjectRunProvider, useNodeRunStatus } from './run-project-provider'
import type { RunStep } from '#/trigger/run-workflow'

const subscribe = vi.mocked(useRealtimeRunsWithTag)

// No globals in this config, so testing-library does not auto-clean and every
// render would leave its `data-testid` behind for the next one.
afterEach(cleanup)

/** Publish one run, however far it got, and read back what one node sees. */
function renderNode(
  run: {
    status: string
    output?: { steps: RunStep[] }
    metadata?: { steps: RunStep[] }
  },
  nodeId = 'n_1',
) {
  // Some cases compare two renders in one test, and `afterEach` is too late for that.
  cleanup()

  subscribe.mockReturnValue({
    runs: [{ id: 'run_1', createdAt: new Date('2026-01-01'), ...run }] as never,
    error: undefined,
    stop: () => {},
  } as never)

  function Probe() {
    return (
      <span data-testid="status">{useNodeRunStatus(nodeId) ?? 'none'}</span>
    )
  }

  render(
    <ProjectRunProvider projectId="p_1" accessToken="tok">
      <Probe />
    </ProjectRunProvider>,
  )

  return screen.getByTestId('status').textContent
}

describe('useNodeRunStatus', () => {
  it('reads the state of the step with the node’s own id', () => {
    expect(
      renderNode({
        status: 'EXECUTING',
        metadata: { steps: [{ id: 'n_1', status: 'running' }] },
      }),
    ).toBe('running')

    expect(
      renderNode({
        status: 'EXECUTING',
        metadata: { steps: [{ id: 'other', status: 'running' }] },
      }),
    ).toBe('none')
  })

  it('stops a node whose run has ended but left it running', () => {
    // A worker that died mid-step never corrected the last metadata it published;
    // the run being over is what says the node is not working any more.
    expect(
      renderNode({
        status: 'FAILED',
        output: { steps: [{ id: 'n_1', status: 'running' }] },
      }),
    ).toBe('none')
  })

  it('marks the node that failed, and nothing for a step that is done or pending', () => {
    expect(
      renderNode({
        status: 'FAILED',
        output: { steps: [{ id: 'n_1', status: 'failed' }] },
      }),
    ).toBe('failed')

    expect(
      renderNode({
        status: 'COMPLETED',
        output: { steps: [{ id: 'n_1', status: 'done' }] },
      }),
    ).toBe('none')

    expect(
      renderNode({
        status: 'EXECUTING',
        metadata: { steps: [{ id: 'n_1', status: 'pending' }] },
      }),
    ).toBe('none')
  })
})
