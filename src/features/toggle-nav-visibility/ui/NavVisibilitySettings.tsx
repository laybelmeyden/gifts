'use client';

import { t } from '@contracts/i18n';
import { NAV_KEYS, type NavKey } from '@contracts/nav';
import { ApiError } from '@shared/api';
import { Switch, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { setNavVisibility } from '../api/set-nav-visibility';
import styles from './NavVisibilitySettings.module.css';

const labels: Record<NavKey, string> = {
  lists: t.nav.myLists,
  friends: t.nav.friends,
  giving: t.nav.giving,
  calendar: t.nav.calendar,
  profile: t.nav.profile,
};

type NavVisibilitySettingsProps = {
  hidden: NavKey[];
};

export function NavVisibilitySettings({ hidden }: NavVisibilitySettingsProps) {
  const router = useRouter();
  const showToast = useToast();
  const [hiddenKeys, setHiddenKeys] = useState(hidden);

  async function setVisible(key: NavKey, visible: boolean) {
    const previous = hiddenKeys;
    setHiddenKeys((list) => (visible ? list.filter((item) => item !== key) : [...list, key]));
    try {
      await setNavVisibility({ key, visible });
      router.refresh();
    } catch (error) {
      setHiddenKeys(previous);
      showToast(error instanceof ApiError ? error.message : t.common.networkError);
    }
  }

  return (
    <section className={styles.block}>
      <p className={styles.kicker}>{t.admin.menu.title}</p>
      <p className={styles.lead}>{t.admin.menu.lead}</p>
      <div className={styles.list}>
        {NAV_KEYS.map((key) => {
          const visible = !hiddenKeys.includes(key);
          const label = labels[key];
          return (
            <div key={key} className={styles.row}>
              <span>
                <strong>{label}</strong>
                <small>{visible ? t.nav.visibility.visibleHint : t.nav.visibility.hiddenHint}</small>
              </span>
              <Switch
                checked={visible}
                label={visible ? t.nav.visibility.hide(label) : t.nav.visibility.show(label)}
                onChange={(checked) => void setVisible(key, checked)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
