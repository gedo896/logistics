/**
 * Member avatar: menu, upload, capture from camera, and removal.
 * Replaces public/assets/tenant/app/js/pages/members/show/avatar.js.
 * The Laravel backend endpoints and window.memberShowConfig.avatar already
 * exist in resources/views/tenant/app/members/show.blade.php.
 */
(() => {
    'use strict';

    function initializeAvatar() {
        const config = window.memberShowConfig?.avatar;
        const root = document.querySelector('.app-avatar-input');
        const input = document.getElementById('member_avatar_input');
        const preview = document.getElementById('member_avatar_preview');
        const menu = document.getElementById('member_avatar_actions_menu');
        const actionsButton = document.getElementById('member_avatar_actions_btn');
        const uploadButton = document.getElementById('member_avatar_upload_btn');
        const cameraButton = document.getElementById('member_avatar_camera_btn');
        const removeButton = document.getElementById('member_avatar_remove_btn');

        if (!config?.uploadUrl || !root || !input || !preview || !menu || !actionsButton || !uploadButton) {
            console.warn('Member avatar UI or configuration is missing.');
            return;
        }

        const MAX_BYTES = 5 * 1024 * 1024;
        const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
        let busy = false;
        let hasAvatar = !!(config.currentUrl && config.currentUrl !== config.blankUrl);

        // Make the menu independent of existing CSS class names.
        root.style.position = 'relative';
        menu.hidden = true;
        menu.style.setProperty('display', 'none', 'important');
        actionsButton.setAttribute('aria-expanded', 'false');

        function canUse(element) {
            return !!element && getComputedStyle(element).display !== 'none';
        }

        function showMessage(message, isError = false) {
            if (window.Swal && typeof window.Swal.fire === 'function') {
                window.Swal.fire({
                    icon: isError ? 'error' : 'success',
                    text: message,
                });
                return;
            }
            window.alert(message);
        }

        function setMenu(open) {
            const allowed = canUse(actionsButton) && !busy;
            const visible = !!open && allowed;
            menu.hidden = !visible;
            menu.style.setProperty('display', visible ? 'block' : 'none', 'important');
            menu.style.setProperty('z-index', '1100', 'important');
            menu.style.setProperty('visibility', visible ? 'visible' : 'hidden', 'important');
            menu.style.setProperty('opacity', visible ? '1' : '0', 'important');
            menu.style.setProperty('pointer-events', visible ? 'auto' : 'none', 'important');
            if (visible) {
                menu.style.setProperty('position', 'absolute', 'important');
                menu.style.setProperty('top', '100%', 'important');
                menu.style.setProperty('right', '0', 'important');
                menu.style.setProperty('min-width', '240px', 'important');
            }
            if (visible) {
                // The menu's layout remains controlled by the existing stylesheet.
                menu.classList.add('show', 'is-open', 'active');
            } else {
                menu.classList.remove('show', 'is-open', 'active');
            }
            actionsButton.setAttribute('aria-expanded', visible ? 'true' : 'false');
        }

        function setBusy(isBusy) {
            busy = isBusy;
            [actionsButton, uploadButton, cameraButton, removeButton].forEach((button) => {
                if (button) button.disabled = isBusy;
            });
        }

        function setAvatar(url) {
            // Refresh a changed URL even if the filename is unchanged.
            const freshUrl = new URL(url, window.location.origin);
            freshUrl.searchParams.set('avatar_v', String(Date.now()));
            preview.style.backgroundImage = `url(${JSON.stringify(freshUrl.href)})`;
            hasAvatar = !!(url && url !== config.blankUrl);
            // Also refresh any thumbnail on this page using the previous avatar URL.
            document.querySelectorAll('img').forEach((image) => {
                if (image.src && config.currentUrl && image.src.split('?')[0] === config.currentUrl.split('?')[0]) {
                    image.src = freshUrl.href;
                }
            });
            config.currentUrl = url;
            if (removeButton && canUse(removeButton)) {
                removeButton.hidden = !hasAvatar;
            }
        }

        async function sendRequest(url, options) {
            const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const response = await fetch(url, {
                ...options,
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                    ...(options.headers || {}),
                },
            });
            const body = await response.json().catch(() => ({}));
            if (!response.ok || body.status === false) {
                const validationError = Object.values(body.errors || {}).flat()[0];
                const suffix = response.status === 419 ? ' (Session expired; refresh the page)' : '';
                throw new Error(validationError || body.message || `HTTP ${response.status}${suffix}`);
            }
            return body;
        }

        async function uploadFile(file) {
            if (!file || busy) return;
            if (!allowedMimeTypes.has(file.type)) {
                showMessage('اختر صورة JPG أو PNG أو WEBP.', true);
                return;
            }
            if (file.size > MAX_BYTES) {
                showMessage('حجم الصورة يجب ألا يزيد عن 5 ميجابايت.', true);
                return;
            }
            setMenu(false);
            setBusy(true);
            try {
                const formData = new FormData();
                formData.append('avatar', file, file.name || 'member-avatar.jpg');
                const result = await sendRequest(config.uploadUrl, {
                    method: 'POST',
                    body: formData,
                });
                const avatarUrl = result?.data?.avatar_url;
                if (!avatarUrl) throw new Error('Server did not return avatar_url.');
                setAvatar(avatarUrl);
                showMessage(result.message || 'تم تحديث صورة العضو بنجاح.');
            } catch (error) {
                console.error('Member avatar upload failed', error);
                showMessage(`تعذر رفع صورة العضو: ${error.message}`, true);
            } finally {
                setBusy(false);
                input.value = '';
            }
        }

        function openFilePicker(useCamera = false) {
            if (busy || !canUse(actionsButton)) return;
            setMenu(false);
            if (useCamera) input.setAttribute('capture', 'environment');
            else input.removeAttribute('capture');
            input.value = '';
            input.click();
        }

        actionsButton.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            setMenu(menu.hidden);
        });

        // Clicking the picture itself is also a convenient editing action.
        preview.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            setMenu(menu.hidden);
        });
        preview.style.cursor = 'pointer';

        uploadButton.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            openFilePicker();
        });

        input.addEventListener('change', () => {
            const file = input.files?.[0];
            if (file) void uploadFile(file);
        });

        // Mobile browsers use the camera via capture; on desktop, open a camera dialog.
        async function openCameraDialog() {
            if (!navigator.mediaDevices?.getUserMedia) {
                openFilePicker(true);
                return;
            }
            setMenu(false);
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:20px;';
            const panel = document.createElement('div');
            panel.style.cssText = 'background:white;color:#111;border-radius:12px;padding:16px;max-width:480px;width:100%;text-align:center;';
            panel.innerHTML = '<strong style="display:block;margin-bottom:12px">التقاط صورة العضو</strong>' +
                '<video autoplay playsinline muted style="display:block;width:100%;border-radius:8px;background:#111"></video>' +
                '<div style="display:flex;gap:10px;justify-content:center;margin-top:12px">' +
                '<button type="button" data-capture style="background:#dc2626;color:white;padding:9px 16px;border-radius:8px">التقاط</button>' +
                '<button type="button" data-cancel style="background:#eee;color:#111;padding:9px 16px;border-radius:8px">إلغاء</button></div>';
            overlay.append(panel);
            document.body.append(overlay);
            const video = panel.querySelector('video');
            let stream;
            let finished = false;
            const close = () => {
                if (finished) return;
                finished = true;
                stream?.getTracks().forEach((track) => track.stop());
                overlay.remove();
                document.removeEventListener('keydown', onEscape);
            };
            const onEscape = (event) => {
                if (event.key === 'Escape') close();
            };
            document.addEventListener('keydown', onEscape);
            overlay.addEventListener('click', (event) => {
                if (event.target === overlay) close();
            });
            panel.querySelector('[data-cancel]').addEventListener('click', close);
            panel.querySelector('[data-capture]').addEventListener('click', () => {
                if (!video.videoWidth) return;
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                canvas.getContext('2d').drawImage(video, 0, 0);
                canvas.toBlob((blob) => {
                    close();
                    if (blob) void uploadFile(new File([blob], 'member-camera.jpg', { type: 'image/jpeg' }));
                }, 'image/jpeg', 0.88);
            });
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                if (finished) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }
                video.srcObject = stream;
            } catch (error) {
                close();
                console.warn('Camera access denied or unavailable', error);
                showMessage('تعذر فتح الكاميرا. تأكد من إذن الكاميرا أو اختر صورة من الجهاز.', true);
            }
        }

        cameraButton?.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (busy || !canUse(actionsButton)) return;
            void openCameraDialog();
        });

        removeButton?.addEventListener('click', async (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!hasAvatar || busy || !canUse(removeButton)) return;
            if (!window.confirm('هل تريد حذف صورة العضو؟')) return;
            setMenu(false);
            setBusy(true);
            try {
                const result = await sendRequest(config.deleteUrl, { method: 'DELETE' });
                setAvatar(result?.data?.avatar_url || config.blankUrl);
                showMessage(result.message || 'تم حذف صورة العضو.');
            } catch (error) {
                console.error('Member avatar delete failed', error);
                showMessage(`تعذر حذف صورة العضو: ${error.message}`, true);
            } finally {
                setBusy(false);
            }
        });

        document.addEventListener('click', (event) => {
            if (!root.contains(event.target)) setMenu(false);
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setMenu(false);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeAvatar, { once: true });
    } else {
        initializeAvatar();
    }
})();
