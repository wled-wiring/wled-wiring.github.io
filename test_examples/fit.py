import numpy as np
from scipy.optimize import curve_fit

# Messdaten
U = np.array([
2.705714286,2.817142857,2.914285714,3.002857143,3.077142857,3.14,3.211428571,3.274285714

])

I = np.array([
0.0005,0.002333333,0.005,0.008166667,0.012166667,0.016833333,0.021,0.025666667
])

def led_model(I, Rs, k, Is):
    return I*Rs + (1.0/k)*np.log(I/Is + 1)

# Startwerte
p0 = [11, 15.0, 7e-22]

popt, pcov = curve_fit(
    led_model,
    I,
    U,
    p0=p0,
    bounds=([0, 0.1, 1e-30],
            [100, 1000, 1e-3])
)

Rs, k, Is = popt
print("Rs =", Rs, "Ohm")
print("k  =", k, "1/V")
print("Is =", Is, "A")