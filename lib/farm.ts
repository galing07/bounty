// Farm plans: one concrete plan per protocol, derived from its own record.
//
// Every plan is built by farmStepsFor from the protocol's category, chains, TVL and
// age — never from a hand-written list of names. Each step names the action, an
// approximate cost in USD (all costs are estimates, marked "est.") and a time frame.
// A plan has 5 steps, plus a 6th when the protocol runs on more than one chain or
// holds at least $1B of TVL, where splitting the position is worth a step of its own.

import type { SnapshotProtocol } from './model.ts';

/** A farm step: the action, what it costs, and how long it takes. */
export interface FarmStep {
  text: string;
  cost: string;
  time: string;
}

/** A step as one string: its action, then its cost and time, within 20..600 characters. */
export function stepText(step: FarmStep): string {
  let s = `${step.text} Cost: ${step.cost}. Time: ${step.time}.`;
  if (s.length > 600) s = `${s.slice(0, 596)}...`;
  if (s.length < 20) s = `${s} Hold the position and check the protocol's own page.`;
  return s;
}

/** The first chain a protocol names, or a neutral phrase. */
export function chainOf(p: SnapshotProtocol): string {
  return p.chains.length > 0 ? p.chains[0]! : 'its main chain';
}

/** How much capital one farm position needs, from the protocol's own TVL. */
export function capitalFor(p: SnapshotProtocol): number {
  if (p.tvl_usd >= 5_000_000_000) return 250;
  if (p.tvl_usd >= 1_000_000_000) return 150;
  if (p.tvl_usd >= 100_000_000) return 100;
  return 50;
}

/** How long to hold, from the protocol's age: younger protocols get a longer window. */
export function holdDaysFor(age: number | null): number {
  if (age === null) return 30;
  if (age < 180) return 60;
  if (age < 365) return 45;
  return 30;
}

/** The category's core action, in words a farmer can follow. */
export function actionFor(p: SnapshotProtocol, capital: number, chain: string): string {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('risk curator') || c.includes('curator') || c.includes('allocator') || c.includes('capital allocator')) {
    return `Deposit $${capital} of USDC into a ${name} vault on ${chain} and keep the vault shares.`;
  }
  if (c.includes('rwa') || c.includes('real world')) {
    return `Mint $${capital} of the protocol's yield-bearing asset on ${chain} through ${name} and hold it.`;
  }
  if (c.includes('basis trad') || c.includes('cedefi')) {
    return `Deposit $${capital} of USDC into ${name}'s basis strategy on ${chain} and keep the position open.`;
  }
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) {
    return `Supply $${capital} of USDC to ${name} on ${chain}, then borrow a small amount against it and repay it.`;
  }
  if (c.includes('dex') || c.includes('leveraged farm')) {
    return `Provide $${capital} of liquidity to ${name}'s main pool on ${chain} and keep the position open.`;
  }
  if (c.includes('yield') || c.includes('yield aggregator')) {
    return `Deposit $${capital} of USDC into ${name}'s highest-TVL vault on ${chain} and let it compound.`;
  }
  if (c.includes('restak') || c.includes('staking pool') || c.includes('liquid staking')) {
    return `Stake $${capital} of the chain's staking asset through ${name} and keep the receipt token.`;
  }
  if (c.includes('bridge') || c.includes('cross-chain')) {
    return `Bridge $${capital} of USDC to ${chain} through ${name} and use the bridged funds inside its app.`;
  }
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options')) {
    return `Deposit $${capital} of USDC as margin on ${name} and open one small hedged trade.`;
  }
  if (c.includes('prediction')) {
    return `Fund $${capital} on ${name} and place one position in a market that settles after a week.`;
  }
  if (c.includes('stable') || c.includes('stablecoin')) {
    return `Mint or deposit $${capital} of the stable asset through ${name} on ${chain} and hold it.`;
  }
  if (c.includes('insurance')) {
    return `Buy $${capital} of cover from ${name} on ${chain} and keep the policy active.`;
  }
  if (c.includes('payment')) {
    return `Route $${capital} of payments through ${name} on ${chain} and keep the receipts.`;
  }
  if (c.includes('governance')) {
    return `Deposit $${capital} into ${name} on ${chain} and vote in its next governance round.`;
  }
  if (c.includes('chain') || c.includes('layer')) {
    return `Bridge $${capital} of USDC to ${name}'s chain and use one of its native apps for a week.`;
  }
  return `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`;
}

/** The weekly qualifying action, flavored by category so the plan is not one template. */
export function weeklyActionFor(p: SnapshotProtocol): string {
  const c = (p.category ?? '').toLowerCase();
  if (c.includes('lend') || c.includes('cdp')) return 'Make one qualifying action each week: a fresh supply, a small borrow, or a repayment.';
  if (c.includes('dex') || c.includes('yield')) return 'Make one qualifying action each week: a swap, a deposit, or a claim of the rewards the pool pays.';
  if (c.includes('restak') || c.includes('staking')) return 'Make one qualifying action each week: a top-up stake, or a vote in the protocol’s governance.';
  if (c.includes('perpetual') || c.includes('derivative')) return 'Make one qualifying action each week: one small trade, or a deposit that raises your margin.';
  if (c.includes('rwa') || c.includes('curator') || c.includes('allocator')) return 'Make one qualifying action each week: a top-up deposit, or a move between two of its vaults.';
  if (c.includes('bridge')) return 'Make one qualifying action each week: a bridge in either direction, or a swap on the destination chain.';
  if (c.includes('prediction')) return 'Make one qualifying action each week: one position in a fresh market.';
  return 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.';
}

/**
 * A protocol's farm plan: five steps, six when it spans chains or holds $1B or more.
 * Every step carries an estimated cost and a time frame; nothing here is a promise
 * of a token, a points program, or a reward.
 */
export function farmStepsFor(p: SnapshotProtocol, age: number | null): FarmStep[] {
  const chain = chainOf(p);
  const capital = capitalFor(p);
  const hold = holdDaysFor(age);
  const secondChain = p.chains.length > 1 ? p.chains[1]! : null;
  const steps: FarmStep[] = [
    {
      text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.',
      cost: 'est. under $3 of gas for the first transaction',
      time: '5 minutes',
    },
    {
      text: actionFor(p, capital, chain),
      cost: `est. $${capital} of capital and about $${capital >= 150 ? 8 : 4} of gas`,
      time: '15 minutes to set up',
    },
    {
      text: weeklyActionFor(p),
      cost: 'est. about $2 of gas a week',
      time: '10 minutes a week',
    },
    {
      text: `Hold the position for at least ${hold} days so the activity is counted in more than one snapshot, then open the protocol's own points or rewards page and claim only from the link it publishes.`,
      cost: `est. the $${capital} stays in the position; no fee to check, and never pay to claim`,
      time: `${hold} days`,
    },
    {
      text: 'Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.',
      cost: 'est. nothing but the log',
      time: '5 minutes',
    },
  ];
  if (secondChain !== null || p.tvl_usd >= 1_000_000_000) {
    const where = secondChain !== null ? `on ${secondChain} as well` : `across two of ${p.name}'s vaults`;
    steps.splice(2, 0, {
      text: `Split the position: repeat the deposit ${where} so a single pool or vault is not your whole exposure.`,
      cost: `est. another $${Math.round(capital / 2)} of capital and about $4 of gas`,
      time: '15 minutes',
    });
  }
  return steps;
}

/** The plan as the strings board.json carries. */
export function farmSteps(p: SnapshotProtocol, age: number | null): string[] {
  return farmStepsFor(p, age).map(stepText);
}
