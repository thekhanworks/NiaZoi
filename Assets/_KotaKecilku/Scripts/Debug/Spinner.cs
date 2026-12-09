using UnityEngine;

namespace SMCity.DebugTools
{
    /// <summary>Memutar objek terus-menerus; dipakai kubus uji di scene Boot.</summary>
    public class Spinner : MonoBehaviour
    {
        [SerializeField] Vector3 degreesPerSecond = new Vector3(15f, 45f, 0f);

        void Update()
        {
            transform.Rotate(degreesPerSecond * Time.deltaTime, Space.Self);
        }
    }
}
