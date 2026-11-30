import React from 'react';
import { useRouter } from 'expo-router';
import { ChildSelectorScreenScreen, type ChildItem } from '../../../screens/dashboard/ChildSelectorScreenScreen';
import { CreciendoChildDirectoryClient } from '../../../modules/dashboard/child-directory-client';
import { CreciendoChildContextClient } from '../../../modules/dashboard/child-context-client';
import { ScopeSwitchTransaction } from '../../../modules/dashboard/scope-switch-transaction';
import { ActiveChildStateMachine } from '../../../modules/dashboard/active-child-state';
import { getActiveChild, getSupabaseClient, setActiveChild } from '../../../modules/platform/supabase-client';
import { getCancellationRegistry } from '../../../modules/platform/cancellation-registry';
import { growthStore } from '../../../modules/growth/growth-store';
import { useActiveChild } from '../../../context/ActiveChildContext';

export default function SelectChildRoute() {
  const router = useRouter();
  const { refreshChildren } = useActiveChild();
  const [children, setChildren] = React.useState<readonly ChildItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSelecting, setIsSelecting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string>();
  const directoryClient = React.useMemo(() => new CreciendoChildDirectoryClient(), []);
  const contextClient = React.useMemo(() => new CreciendoChildContextClient(), []);
  const loadChildren = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(undefined);
    const result = await directoryClient.list();
    if (result.status === 'success') {
      setChildren(result.children);
    } else {
      setErrorMessage(result.message);
    }
    setIsLoading(false);
  }, [directoryClient]);

  React.useEffect(() => {
    const timer = setTimeout(() => { void loadChildren(); }, 0);
    return () => { clearTimeout(timer); directoryClient.cancelPending(); contextClient.cleanup(); };
  }, [contextClient, directoryClient, loadChildren]);

  const selectChild = React.useCallback(async (child: ChildItem) => {
    const session = getSupabaseClient().getSession();
    if (!session?.guardianId) { setErrorMessage('Inicia sesión de nuevo para seleccionar un niño.'); return; }
    setIsSelecting(true);
    try {
      const active = getActiveChild();
      const sameCareSpace = active?.careSpaceId === child.careSpaceId;
      if (active && !sameCareSpace) {
        getCancellationRegistry().cancelChildScope(active.childId, 'Cambio de espacio de cuidado');
        growthStore.clear();
        setActiveChild(null);
      }
      const guardianId = session.guardianId;
      const stateMachine = new ActiveChildStateMachine(guardianId, sameCareSpace ? active!.careSpaceId : child.careSpaceId);
      if (active && sameCareSpace) stateMachine.selectChild({ guardianId, careSpaceId: active.careSpaceId, childId: active.childId, childFirstName: active.name, updatedAt: new Date().toISOString() });
      const transaction = new ScopeSwitchTransaction(stateMachine, contextClient, {
        cancelRequests: (scope) => { getCancellationRegistry().cancelChildScope(scope.childId, 'Cambio de expediente'); growthStore.clear(); },
      });
      const result = await transaction.switchScope({ guardianId, careSpaceId: child.careSpaceId, targetChild: { childId: child.childId, childFirstName: child.childFirstName } });
      if (result.status === 'success') {
        await refreshChildren(child.childId);
        if (getSupabaseClient().getSession()?.guardianId !== guardianId) { setIsSelecting(false); return; }
        setActiveChild({ childId: child.childId, name: result.newScope.childFirstName, birthDate: child.birthDate, careSpaceName: child.careSpaceName, careSpaceId: child.careSpaceId, contextToken: result.newScope.contextToken });
        if (router.canGoBack()) router.back();
        else router.replace('/(app)/(tabs)' as any);
      } else if (result.code === 'SAME_CHILD') {
        setIsSelecting(false);
        return;
      } else {
        setErrorMessage('No se pudo verificar el acceso a este perfil. Selecciona otro o vuelve a intentarlo.');
      }
    } catch {
      setErrorMessage('No se pudo abrir el perfil. Vuelve a intentarlo.');
    } finally {
      setIsSelecting(false);
    }
  }, [contextClient, refreshChildren, router]);

  const activeChildId = getActiveChild()?.childId;
  return <ChildSelectorScreenScreen childrenList={children} activeChildId={activeChildId} isLoading={isLoading} isSelecting={isSelecting} errorMessage={errorMessage} onRetry={() => { void loadChildren(); }} onSelectChild={selectChild} onAddSibling={() => router.push('/(onboarding)/add-sibling' as never)} onClose={() => router.back()} />;
}
