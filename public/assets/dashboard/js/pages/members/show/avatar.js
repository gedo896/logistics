/*
|--------------------------------------------------------------------------
| Member Avatar / Camera
|--------------------------------------------------------------------------
*/

document.addEventListener(
    'DOMContentLoaded',
    function () {
        'use strict';

        const memberShow =
            window.memberShow || {};

        const config =
            memberShow.getConfig
                ? memberShow.getConfig()
                : (
                    window.memberShowConfig ||
                    {}
                );

        const avatarConfig =
            config.avatar || {};

        const translations =
            config.translations || {};

        const fileInput =
            document.getElementById(
                'member_avatar_input'
            );

        const preview =
            document.getElementById(
                'member_avatar_preview'
            );

        const removeInput =
            document.getElementById(
                'member_avatar_remove'
            );

        const removeButton =
            document.getElementById(
                'member_avatar_remove_btn'
            );

        const actionsButton =
            document.getElementById(
                'member_avatar_actions_btn'
            );

        const actionsMenu =
            document.getElementById(
                'member_avatar_actions_menu'
            );

        const uploadButton =
            document.getElementById(
                'member_avatar_upload_btn'
            );

        const cameraButton =
            document.getElementById(
                'member_avatar_camera_btn'
            );

        const cameraModal =
            document.getElementById(
                'member_camera_modal'
            );

        const cameraVideo =
            document.getElementById(
                'member_camera_video'
            );

        const cameraCanvas =
            document.getElementById(
                'member_camera_canvas'
            );

        const cameraError =
            document.getElementById(
                'member_camera_error'
            );

        const cameraCapture =
            document.getElementById(
                'member_camera_capture'
            );

        const cameraClose =
            document.getElementById(
                'member_camera_close'
            );

        const cameraCancel =
            document.getElementById(
                'member_camera_cancel'
            );

        if (
            !fileInput ||
            !preview ||
            !removeInput ||
            !removeButton ||
            !actionsButton ||
            !actionsMenu ||
            !uploadButton ||
            !cameraButton ||
            !cameraModal ||
            !cameraVideo ||
            !cameraCanvas ||
            !cameraError ||
            !cameraCapture ||
            !cameraClose ||
            !cameraCancel
        ) {
            return;
        }

        const cameraBackdrop =
            cameraModal.querySelector(
                '.app-camera-backdrop'
            );

        const cameraCaptureIcon =
            document.getElementById(
                'member_camera_capture_icon'
            );

        const cameraCaptureSpinner =
            document.getElementById(
                'member_camera_capture_spinner'
            );

        const cameraCaptureSuccess =
            document.getElementById(
                'member_camera_capture_success'
            );

        const cameraCaptureText =
            document.getElementById(
                'member_camera_capture_text'
            );

        const blankAvatar =
            avatarConfig.blankUrl || '';

        const avatarUploadUrl =
            avatarConfig.uploadUrl || '';

        const avatarDeleteUrl =
            avatarConfig.deleteUrl || '';

        const csrfMeta =
            document.querySelector(
                'meta[name="csrf-token"]'
            );

        const csrfToken =
            csrfMeta
                ? csrfMeta.getAttribute(
                    'content'
                )
                : null;

        let currentAvatarUrl =
            avatarConfig.currentUrl ||
            blankAvatar;

        let cameraStream =
            null;


        /*
        |--------------------------------------------------------------------------
        | Capture Button State
        |--------------------------------------------------------------------------
        */

        function setCameraCaptureState(
            state
        ) {
            cameraCapture.classList.remove(
                'is-success'
            );

            if (state === 'default') {
                cameraCapture.disabled =
                    false;

                if (cameraCaptureIcon) {
                    cameraCaptureIcon.hidden =
                        false;
                }

                if (cameraCaptureSpinner) {
                    cameraCaptureSpinner.hidden =
                        true;
                }

                if (cameraCaptureSuccess) {
                    cameraCaptureSuccess.hidden =
                        true;
                }

                if (cameraCaptureText) {
                    cameraCaptureText.textContent =
                        translations.capturePhoto ||
                        'Capture Photo';
                }

                return;
            }

            if (state === 'uploading') {
                cameraCapture.disabled =
                    true;

                if (cameraCaptureIcon) {
                    cameraCaptureIcon.hidden =
                        true;
                }

                if (cameraCaptureSpinner) {
                    cameraCaptureSpinner.hidden =
                        false;
                }

                if (cameraCaptureSuccess) {
                    cameraCaptureSuccess.hidden =
                        true;
                }

                if (cameraCaptureText) {
                    cameraCaptureText.textContent =
                        translations.uploading ||
                        'Uploading...';
                }

                return;
            }

            if (state === 'success') {
                cameraCapture.disabled =
                    true;

                if (cameraCaptureIcon) {
                    cameraCaptureIcon.hidden =
                        true;
                }

                if (cameraCaptureSpinner) {
                    cameraCaptureSpinner.hidden =
                        true;
                }

                if (cameraCaptureSuccess) {
                    cameraCaptureSuccess.hidden =
                        false;
                }

                if (cameraCaptureText) {
                    cameraCaptureText.textContent =
                        translations.uploadSuccess ||
                        'Upload successful';
                }

                cameraCapture.classList.add(
                    'is-success'
                );
            }
        }


        /*
        |--------------------------------------------------------------------------
        | Upload Avatar
        |--------------------------------------------------------------------------
        */

        async function uploadAvatar(
            file
        ) {
            const formData =
                new FormData();

            formData.append(
                'avatar',
                file
            );

            const response =
                await fetch(
                    avatarUploadUrl,
                    {
                        method:
                            'POST',

                        headers: {
                            'X-CSRF-TOKEN':
                            csrfToken,

                            'Accept':
                                'application/json',
                        },

                        body:
                        formData,
                    }
                );

            let result =
                null;

            try {
                result =
                    await response.json();
            } catch (error) {
                throw new Error(
                    'Invalid server response.'
                );
            }

            if (!response.ok) {
                console.error(
                    'Avatar Upload Response:',
                    result
                );

                throw new Error(
                    result?.message ||
                    'Avatar upload failed.'
                );
            }

            if (
                result.data?.avatar_url
            ) {
                currentAvatarUrl =
                    result.data.avatar_url;

                preview.style.backgroundImage =
                    `url('${currentAvatarUrl}?v=${Date.now()}')`;
            }

            fileInput.value =
                '';

            removeInput.value =
                '0';

            return result;
        }


        /*
        |--------------------------------------------------------------------------
        | Delete Avatar
        |--------------------------------------------------------------------------
        */

        async function deleteAvatar() {
            const response =
                await fetch(
                    avatarDeleteUrl,
                    {
                        method:
                            'DELETE',

                        headers: {
                            'X-CSRF-TOKEN':
                            csrfToken,

                            'Accept':
                                'application/json',
                        },
                    }
                );

            let result =
                null;

            try {
                result =
                    await response.json();
            } catch (error) {
                throw new Error(
                    'Invalid server response.'
                );
            }

            if (!response.ok) {
                console.error(
                    'Avatar Delete Response:',
                    result
                );

                throw new Error(
                    result?.message ||
                    'Avatar delete failed.'
                );
            }

            currentAvatarUrl =
                result.data?.avatar_url ||
                blankAvatar;

            preview.style.backgroundImage =
                `url('${currentAvatarUrl}?v=${Date.now()}')`;

            fileInput.value =
                '';

            removeInput.value =
                '0';

            return result;
        }


        /*
        |--------------------------------------------------------------------------
        | Actions Menu
        |--------------------------------------------------------------------------
        */

        actionsButton.addEventListener(
            'click',
            function (event) {
                event.stopPropagation();

                actionsMenu.classList.toggle(
                    'show'
                );
            }
        );

        document.addEventListener(
            'click',
            function (event) {
                if (
                    !actionsMenu.contains(
                        event.target
                    ) &&
                    !actionsButton.contains(
                        event.target
                    )
                ) {
                    actionsMenu.classList.remove(
                        'show'
                    );
                }
            }
        );

        uploadButton.addEventListener(
            'click',
            function () {
                actionsMenu.classList.remove(
                    'show'
                );

                fileInput.click();
            }
        );


        /*
        |--------------------------------------------------------------------------
        | File Upload
        |--------------------------------------------------------------------------
        */

        fileInput.addEventListener(
            'change',
            async function () {
                const file =
                    this.files[0];

                if (!file) {
                    return;
                }

                if (
                    !file.type.startsWith(
                        'image/'
                    )
                ) {
                    this.value = '';

                    return;
                }

                const imageUrl =
                    URL.createObjectURL(
                        file
                    );

                preview.style.backgroundImage =
                    `url('${imageUrl}')`;

                removeInput.value =
                    '0';

                try {
                    const result =
                        await uploadAvatar(
                            file
                        );

                    if (
                        typeof showAppToast ===
                        'function'
                    ) {
                        showAppToast(
                            'success',

                            translations.successTitle ||
                            'Success',

                            result.message
                        );
                    }
                } catch (error) {
                    console.error(
                        'Avatar Upload Error:',
                        error
                    );

                    preview.style.backgroundImage =
                        `url('${currentAvatarUrl}')`;

                    if (
                        typeof showAppToast ===
                        'function'
                    ) {
                        showAppToast(
                            'error',

                            translations.errorTitle ||
                            'Error',

                            error.message
                        );
                    }
                } finally {
                    URL.revokeObjectURL(
                        imageUrl
                    );
                }
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Open Camera
        |--------------------------------------------------------------------------
        */

        cameraButton.addEventListener(
            'click',
            async function () {
                actionsMenu.classList.remove(
                    'show'
                );

                setCameraCaptureState(
                    'default'
                );

                cameraError.hidden =
                    true;

                cameraVideo.hidden =
                    false;

                cameraModal.hidden =
                    false;

                if (
                    !navigator.mediaDevices ||
                    !navigator.mediaDevices
                        .getUserMedia
                ) {
                    cameraVideo.hidden =
                        true;

                    cameraError.hidden =
                        false;

                    cameraCapture.disabled =
                        true;

                    return;
                }

                try {
                    cameraStream =
                        await navigator
                            .mediaDevices
                            .getUserMedia({
                                audio:
                                    false,

                                video: {
                                    facingMode:
                                        'user',

                                    width: {
                                        ideal:
                                            1280,
                                    },

                                    height: {
                                        ideal:
                                            1280,
                                    },
                                },
                            });

                    cameraVideo.srcObject =
                        cameraStream;

                    await cameraVideo.play();
                } catch (error) {
                    console.error(
                        'Camera Error:',
                        error
                    );

                    cameraVideo.hidden =
                        true;

                    cameraError.hidden =
                        false;

                    cameraCapture.disabled =
                        true;
                }
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Capture Photo
        |--------------------------------------------------------------------------
        */

        cameraCapture.addEventListener(
            'click',
            function () {
                if (!cameraStream) {
                    return;
                }

                const videoWidth =
                    cameraVideo.videoWidth;

                const videoHeight =
                    cameraVideo.videoHeight;

                if (
                    !videoWidth ||
                    !videoHeight
                ) {
                    return;
                }

                const cropSize =
                    Math.min(
                        videoWidth,
                        videoHeight
                    );

                const sourceX =
                    (
                        videoWidth -
                        cropSize
                    ) / 2;

                const sourceY =
                    (
                        videoHeight -
                        cropSize
                    ) / 2;

                cameraCanvas.width =
                    300;

                cameraCanvas.height =
                    300;

                const context =
                    cameraCanvas.getContext(
                        '2d'
                    );

                context.clearRect(
                    0,
                    0,
                    300,
                    300
                );

                context.drawImage(
                    cameraVideo,

                    sourceX,
                    sourceY,

                    cropSize,
                    cropSize,

                    0,
                    0,

                    300,
                    300
                );

                cameraCanvas.toBlob(
                    async function (
                        blob
                    ) {
                        if (!blob) {
                            setCameraCaptureState(
                                'default'
                            );

                            return;
                        }

                        const file =
                            new File(
                                [blob],

                                `avatar-${Date.now()}.jpg`,

                                {
                                    type:
                                        'image/jpeg',
                                }
                            );

                        const imageUrl =
                            URL.createObjectURL(
                                file
                            );

                        preview.style.backgroundImage =
                            `url('${imageUrl}')`;

                        removeInput.value =
                            '0';

                        setCameraCaptureState(
                            'uploading'
                        );

                        try {
                            const result =
                                await uploadAvatar(
                                    file
                                );

                            setCameraCaptureState(
                                'success'
                            );

                            if (
                                typeof showAppToast ===
                                'function'
                            ) {
                                showAppToast(
                                    'success',

                                    translations.successTitle ||
                                    'Success',

                                    result.message
                                );
                            }

                            setTimeout(
                                function () {
                                    closeCamera();

                                    setCameraCaptureState(
                                        'default'
                                    );
                                },
                                900
                            );
                        } catch (error) {
                            console.error(
                                'Camera Avatar Upload Error:',
                                error
                            );

                            preview.style.backgroundImage =
                                `url('${currentAvatarUrl}')`;

                            setCameraCaptureState(
                                'default'
                            );

                            if (
                                typeof showAppToast ===
                                'function'
                            ) {
                                showAppToast(
                                    'error',

                                    translations.errorTitle ||
                                    'Error',

                                    error.message
                                );
                            }
                        } finally {
                            URL.revokeObjectURL(
                                imageUrl
                            );
                        }
                    },

                    'image/jpeg',
                    0.9
                );
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Remove Avatar
        |--------------------------------------------------------------------------
        */

        removeButton.addEventListener(
            'click',
            async function () {
                actionsMenu.classList.remove(
                    'show'
                );

                try {
                    removeButton.disabled =
                        true;

                    const result =
                        await deleteAvatar();

                    if (
                        typeof showAppToast ===
                        'function'
                    ) {
                        showAppToast(
                            'success',

                            translations.successTitle ||
                            'Success',

                            result.message
                        );
                    }
                } catch (error) {
                    console.error(
                        'Avatar Delete Error:',
                        error
                    );

                    if (
                        typeof showAppToast ===
                        'function'
                    ) {
                        showAppToast(
                            'error',

                            translations.errorTitle ||
                            'Error',

                            error.message
                        );
                    }
                } finally {
                    removeButton.disabled =
                        false;
                }
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Close Camera
        |--------------------------------------------------------------------------
        */

        function closeCamera() {
            if (cameraStream) {
                cameraStream
                    .getTracks()
                    .forEach(
                        function (
                            track
                        ) {
                            track.stop();
                        }
                    );

                cameraStream =
                    null;
            }

            cameraVideo.pause();

            cameraVideo.srcObject =
                null;

            cameraModal.hidden =
                true;
        }

        cameraClose.addEventListener(
            'click',
            function () {
                closeCamera();

                setCameraCaptureState(
                    'default'
                );
            }
        );

        cameraCancel.addEventListener(
            'click',
            function () {
                closeCamera();

                setCameraCaptureState(
                    'default'
                );
            }
        );

        cameraBackdrop?.addEventListener(
            'click',
            function () {
                closeCamera();

                setCameraCaptureState(
                    'default'
                );
            }
        );
    }
);
