import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import { App } from '@capacitor/app';

const PUSH_RESUME_COOLDOWN_MS = 15000;

const usePushNotifications = () => {
    const fcmTokenRef = useRef(localStorage.getItem('fcmToken') || null);
    const isInitializingRef = useRef(false);
    const initRunIdRef = useRef(0);
    const lastInitTimeRef = useRef(0);
    const lastPermissionRef = useRef(null);
    const listenersReadyRef = useRef(false);
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;
        let appStateHandle = null;

        const initNativePush = async (isResume = false) => {
            if (!Capacitor.isNativePlatform()) {
                return;
            }

            if (isInitializingRef.current) {
                return;
            }

            const runId = ++initRunIdRef.current;
            isInitializingRef.current = true;

            try {
                // Skip redundant re-initialization on brief focus returns (e.g. Truecaller/dialog dismissal)
                if (isResume && listenersReadyRef.current) {
                    const currentPerm = await FirebaseMessaging.checkPermissions().catch(() => null);
                    if (!isMounted) return;
                    const currentReceive = currentPerm?.receive ?? null;
                    const elapsed = Date.now() - lastInitTimeRef.current;
                    if (elapsed < PUSH_RESUME_COOLDOWN_MS && currentReceive === lastPermissionRef.current) {
                        return;
                    }
                }

                console.log('Initializing native push notifications on platform:', Capacitor.getPlatform());

                // 1. Create High-Priority Notification Channel on Android (API 26+) once
                if (!listenersReadyRef.current && Capacitor.getPlatform() === 'android') {
                    // Delete legacy channel with broken raw sound path if present
                    await FirebaseMessaging.deleteChannel({ id: 'sib_notifications' }).catch(() => null);

                    await FirebaseMessaging.createChannel({
                        id: 'sib_notifications_v1',
                        name: 'SIB Notifications',
                        description: 'General notifications, announcements, referrals and alerts for SIB members',
                        importance: 5, // 5 = IMPORTANCE_HIGH (makes sound, vibrates, displays heads-up banner)
                        visibility: 1, // 1 = VISIBILITY_PUBLIC (shows on lockscreen)
                        vibrate: true, // Note: Plugin expects 'vibrate' (boolean), not 'vibration'
                        lights: true,
                        lightColor: '#d97706'
                        // NOTE: Do NOT pass sound: 'default'. Omitting sound instructs Android OS to
                        // automatically assign the device's system default notification ringtone!
                    }).catch(err => console.log('Channel creation log:', err));
                }

                if (!isMounted) return;

                // 2. Check and Request Push Permissions
                let permStatus = await FirebaseMessaging.checkPermissions().catch(() => null);
                console.log('Current permission status:', permStatus?.receive);

                if (!isResume && (!permStatus || permStatus.receive !== 'granted')) {
                    console.log('Requesting notification permissions...');
                    permStatus = await FirebaseMessaging.requestPermissions().catch(() => null);
                    console.log('Permission response:', permStatus?.receive);
                }

                lastPermissionRef.current = permStatus?.receive ?? null;
                if (!isMounted) return;

                // 3. Retrieve and Register Device FCM Token
                try {
                    const { token } = await FirebaseMessaging.getToken();
                    console.log('Retrieved FCM token:', token ? `${token.substring(0, 15)}...` : 'null');
                    if (isMounted && token) {
                        fcmTokenRef.current = token;
                        localStorage.setItem('fcmToken', token);

                        // Register token with backend
                        const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/auth/register-fcm-token`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ fcmToken: token })
                        });
                        console.log('FCM registration response status:', res.status);
                    }
                } catch (tokenErr) {
                    console.error('Failed to get or register FCM token:', tokenErr);
                }

                if (!isMounted) return;

                // 4. Attach Listeners once (avoid tearing down listeners on resume)
                if (!listenersReadyRef.current) {
                    await FirebaseMessaging.removeAllListeners().catch(() => null);

                    // Foreground push received listener
                    await FirebaseMessaging.addListener('notificationReceived', (event) => {
                        console.log('Push received in foreground:', JSON.stringify(event.notification));
                        const notif = event.notification || {};
                        const title = notif.title || 'New Announcement';
                        const body = notif.body || 'You have a new update in SIB.';

                        // Display a sleek in-app banner when push arrives while user has the app open
                        try {
                            const existingToast = document.getElementById('sib-foreground-push-toast');
                            if (existingToast) existingToast.remove();

                            const toast = document.createElement('div');
                            toast.id = 'sib-foreground-push-toast';
                            toast.style.cssText = `
                                position: fixed;
                                top: calc(env(safe-area-inset-top, 0px) + 16px);
                                left: 16px;
                                right: 16px;
                                z-index: 99999;
                                background: #0a2342;
                                color: #ffffff;
                                border: 1px solid #d4b896;
                                border-radius: 14px;
                                padding: 12px 16px;
                                box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
                                display: flex;
                                align-items: flex-start;
                                gap: 12px;
                                cursor: pointer;
                                animation: sibToastSlideDown 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                                font-family: inherit;
                            `;

                            if (!document.getElementById('sib-toast-style')) {
                                const styleEl = document.createElement('style');
                                styleEl.id = 'sib-toast-style';
                                styleEl.textContent = `
                                    @keyframes sibToastSlideDown {
                                        from { opacity: 0; transform: translateY(-24px) scale(0.96); }
                                        to { opacity: 1; transform: translateY(0) scale(1); }
                                    }
                                `;
                                document.head.appendChild(styleEl);
                            }

                            const iconWrap = document.createElement('div');
                            iconWrap.style.cssText = 'width: 32px; height: 32px; border-radius: 8px; background: rgba(212, 184, 150, 0.2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px;';

                            const svgNS = 'http://www.w3.org/2000/svg';
                            const bellSvg = document.createElementNS(svgNS, 'svg');
                            bellSvg.setAttribute('width', '18');
                            bellSvg.setAttribute('height', '18');
                            bellSvg.setAttribute('viewBox', '0 0 24 24');
                            bellSvg.setAttribute('fill', 'none');
                            bellSvg.setAttribute('stroke', '#d4b896');
                            bellSvg.setAttribute('stroke-width', '2');
                            bellSvg.setAttribute('stroke-linecap', 'round');
                            bellSvg.setAttribute('stroke-linejoin', 'round');
                            const path1 = document.createElementNS(svgNS, 'path');
                            path1.setAttribute('d', 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9');
                            const path2 = document.createElementNS(svgNS, 'path');
                            path2.setAttribute('d', 'M13.73 21a2 2 0 0 1-3.46 0');
                            bellSvg.appendChild(path1);
                            bellSvg.appendChild(path2);
                            iconWrap.appendChild(bellSvg);

                            const textWrap = document.createElement('div');
                            textWrap.style.cssText = 'flex: 1; min-width: 0;';

                            const titleEl = document.createElement('div');
                            titleEl.style.cssText = 'font-size: 0.92rem; font-weight: 700; color: #ffffff; margin-bottom: 2px; line-height: 1.3;';
                            titleEl.textContent = String(title);

                            const bodyEl = document.createElement('div');
                            bodyEl.style.cssText = 'font-size: 0.8rem; color: #d1d5db; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;';
                            bodyEl.textContent = String(body);

                            textWrap.appendChild(titleEl);
                            textWrap.appendChild(bodyEl);
                            toast.appendChild(iconWrap);
                            toast.appendChild(textWrap);

                            toast.onclick = () => {
                                toast.remove();
                                const data = notif.data || notif.additionalData || {};
                                const action = data.action;
                                const t = title.toLowerCase();
                                const b = body.toLowerCase();
                                if (action === 'OPEN_TYB' || t.includes('referral') || b.includes('referral')) {
                                    navigate('/slips');
                                } else if (action === 'OPEN_M2M' || t.includes('m2m')) {
                                    navigate('/slips');
                                } else if (action === 'MEMBERSHIP_RENEWAL' || t.includes('renewal') || b.includes('renewal')) {
                                    navigate('/profile');
                                } else {
                                    navigate('/allnotifications');
                                }
                            };

                            document.body.appendChild(toast);
                            setTimeout(() => {
                                if (document.body.contains(toast)) {
                                    toast.style.transition = 'all 0.3s ease-out';
                                    toast.style.opacity = '0';
                                    toast.style.transform = 'translateY(-16px)';
                                    setTimeout(() => toast.remove(), 300);
                                }
                            }, 5000);
                        } catch (e) {
                            console.log('Error showing foreground toast:', e);
                        }

                        // Dispatch a custom window event so in-app bell / list can update
                        window.dispatchEvent(new CustomEvent('sib-push-received', { detail: notif }));
                    });

                    // Deep-link routing on notification tap
                    await FirebaseMessaging.addListener('notificationActionPerformed', (event) => {
                        console.log('Push action performed: ', JSON.stringify(event.notification));
                        const notif = event.notification || {};
                        const data = notif.data || notif.additionalData || {};
                        const action = data.action;
                        const title = (notif.title || '').toLowerCase();
                        const body = (notif.body || '').toLowerCase();

                        const isReferralPush =
                            action === 'OPEN_TYB' ||
                            event.actionId === 'punch_tyb' ||
                            title.includes('referral') ||
                            body.includes('referral');

                        if (isReferralPush) {
                            const comments = data.referralDetails
                                ? `Regarding referral: ${data.referralDetails}`
                                : (data.referrerName ? `Business from referral by ${data.referrerName}` : '');

                            navigate('/slips', {
                                state: {
                                    action: 'OPEN_TYB',
                                    referrerName: data.referrerName || '',
                                    prefillComments: comments,
                                    crossChapter: data.crossChapter === 'true' || data.crossChapter === true,
                                    chapterId: data.chapterId || null
                                }
                            });
                        } else if (action === 'OPEN_M2M' || title.includes('m2m')) {
                            navigate('/slips', {
                                state: {
                                    action: 'OPEN_M2M',
                                    partnerName: data.partnerName || ''
                                }
                            });
                        } else if (action === 'VIEW_ACTIVITY') {
                            navigate('/myactivity');
                        } else if (action === 'OPEN_MEETINGS' || title.includes('meeting')) {
                            navigate('/meetings');
                        } else if (action === 'OPEN_WALL_OF_WISHES') {
                            navigate('/wall-of-wishes');
                        } else if (
                            action === 'OPEN_PROFILE_BADGES' ||
                            action === 'MEMBERSHIP_RENEWAL' ||
                            title.includes('renewal') ||
                            body.includes('renewal')
                        ) {
                            navigate('/profile');
                        } else {
                            navigate('/allnotifications');
                        }
                    });

                    if (isMounted) {
                        listenersReadyRef.current = true;
                    }
                }

                if (isMounted) {
                    lastInitTimeRef.current = Date.now();
                }
            } catch (error) {
                console.log('Push notifications error:', error?.message);
            } finally {
                if (initRunIdRef.current === runId) {
                    isInitializingRef.current = false;
                }
            }
        };

        // Initialize immediately on mount
        initNativePush(false);

        // 5. Attach App state change listener with cooldown/in-flight guard
        (async () => {
            try {
                if (Capacitor.isNativePlatform() && !appStateHandle) {
                    const handle = await App.addListener('appStateChange', (state) => {
                        if (state.isActive && isMounted) {
                            initNativePush(true);
                        }
                    });
                    if (!isMounted && handle && typeof handle.remove === 'function') {
                        handle.remove();
                    } else {
                        appStateHandle = handle;
                    }
                }
            } catch (e) {
                console.log('App listener error:', e);
            }
        })();

        return () => {
            isMounted = false;
            isInitializingRef.current = false;
            if (appStateHandle && typeof appStateHandle.remove === 'function') {
                appStateHandle.remove();
            }
        };
    }, [navigate]);

    return {
        get fcmToken() {
            return fcmTokenRef.current;
        }
    };
};

export default usePushNotifications;
