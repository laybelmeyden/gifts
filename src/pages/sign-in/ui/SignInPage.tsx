import { AuthPanel } from '@features/auth';
import { HeroScene } from '@widgets/hero-scene';

export function SignInPage({ next, resetDone = false }: { next: string | null; resetDone?: boolean }) {
  return <AuthPanel mode="sign-in" next={next} resetDone={resetDone} art={<HeroScene quote />} />;
}
