import { useState } from 'react';
import { View } from 'react-native';
import type { ChoiceChallenge } from '@/content/types';
import { GameButton } from '../GameButton';
import { CodeBlock, OptionTile, Prompt, Spacer, type ChallengeProps } from './shared';

export function ChoiceChallengeView({ challenge, onResult, locked }: ChallengeProps<ChoiceChallenge>) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <View style={{ flex: 1, gap: 16 }}>
      <Prompt text={challenge.prompt} />
      {challenge.code ? <CodeBlock code={challenge.code} /> : null}
      <View style={{ gap: 10 }}>
        {challenge.options.map((option, i) => (
          <OptionTile
            key={option}
            index={i}
            label={option}
            selected={selected === i}
            onPress={() => !locked && setSelected(i)}
          />
        ))}
      </View>
      <Spacer />
      <GameButton
        title="Check"
        disabled={selected === null || locked}
        onPress={() => onResult(selected === challenge.answer)}
      />
    </View>
  );
}
