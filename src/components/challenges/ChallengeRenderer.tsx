import type { Challenge } from '@/content/types';
import { ChoiceChallengeView } from './ChoiceChallengeView';
import { FillChallengeView } from './FillChallengeView';
import { OrderChallengeView } from './OrderChallengeView';
import { TapCellChallengeView } from './TapCellChallengeView';

type Props = { challenge: Challenge; onResult: (correct: boolean) => void; locked: boolean };

/** Add a new challenge type: define it in content/types.ts, build a view, add a case here. */
export function ChallengeRenderer({ challenge, onResult, locked }: Props) {
  switch (challenge.kind) {
    case 'choice':
      return <ChoiceChallengeView challenge={challenge} onResult={onResult} locked={locked} />;
    case 'tapCell':
      return <TapCellChallengeView challenge={challenge} onResult={onResult} locked={locked} />;
    case 'fill':
      return <FillChallengeView challenge={challenge} onResult={onResult} locked={locked} />;
    case 'order':
      return <OrderChallengeView challenge={challenge} onResult={onResult} locked={locked} />;
  }
}
