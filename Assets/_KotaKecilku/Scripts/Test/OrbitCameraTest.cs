using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UIElements;

namespace SMCity.Test
{
    /// <summary>
    /// Kamera uji yang mengitari target. Seret jari atau mouse untuk memutar,
    /// scroll / cubit dua jari untuk zoom. Dipakai di scene uji karakter.
    /// </summary>
    public class OrbitCameraTest : MonoBehaviour
    {
        [SerializeField] private Transform target;
        [SerializeField] private Vector3 targetOffset = new Vector3(0f, 1.0f, 0f);
        [SerializeField] private float distance = 2.6f;
        [SerializeField] private float minDistance = 1.2f;
        [SerializeField] private float maxDistance = 5f;
        [SerializeField] private float yaw = 180f;
        [SerializeField] private float pitch = 8f;
        [SerializeField] private float rotateSpeed = 0.25f;
        [SerializeField] private float zoomSpeed = 0.005f;
        // Opsional: UI di atas layar; seretan yang dimulai di tombol tidak memutar kamera.
        [SerializeField] private UIDocument uiDocument;

        private float lastPinch;

        private void LateUpdate()
        {
            ReadInput();
            ApplyTransform();
        }

        private void ReadInput()
        {
            var touch = Touchscreen.current;
            if (touch != null && touch.touches.Count > 1 && touch.touches[1].isInProgress)
            {
                // Dua jari: cubit untuk zoom.
                var a = touch.touches[0].position.ReadValue();
                var b = touch.touches[1].position.ReadValue();
                float pinch = Vector2.Distance(a, b);
                if (lastPinch > 0f) distance -= (pinch - lastPinch) * zoomSpeed;
                lastPinch = pinch;
                return;
            }
            lastPinch = 0f;

            var pointer = Pointer.current;
            if (pointer != null && pointer.press.isPressed && !IsOverUi(pointer.position.ReadValue()))
            {
                Vector2 delta = pointer.delta.ReadValue();
                yaw += delta.x * rotateSpeed;
                pitch -= delta.y * rotateSpeed;
            }

            var mouse = Mouse.current;
            if (mouse != null) distance -= mouse.scroll.ReadValue().y * zoomSpeed * 0.2f;
        }

        // Cek apakah posisi layar berada di atas elemen UI Toolkit yang bisa diklik.
        private bool IsOverUi(Vector2 screenPos)
        {
            if (uiDocument == null || uiDocument.rootVisualElement?.panel == null) return false;
            var panel = uiDocument.rootVisualElement.panel;
            var panelPos = RuntimePanelUtils.ScreenToPanel(panel, new Vector2(screenPos.x, Screen.height - screenPos.y));
            return panel.Pick(panelPos) != null;
        }

        private void ApplyTransform()
        {
            pitch = Mathf.Clamp(pitch, -20f, 60f);
            distance = Mathf.Clamp(distance, minDistance, maxDistance);
            Vector3 center = (target != null ? target.position : Vector3.zero) + targetOffset;
            Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
            transform.SetPositionAndRotation(center + rot * new Vector3(0f, 0f, -distance), rot);
        }
    }
}
