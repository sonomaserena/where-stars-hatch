"""Offline authoring fixture in metres and degrees, in the chair's local frame."""
import os
from math import sin, cos, radians, pi
import numpy as np
HEIGHT=float(os.environ.get('P3_HEIGHT','.25'))
FRONT=float(os.environ.get('P3_FRONT','.238'))
DEPTH=float(os.environ.get('P3_DEPTH','.35'))
BACK=FRONT+DEPTH
OFFSET=float(os.environ.get('P3_OFFSET','.075'))
YAW=float(os.environ.get('P3_YAW','12'))
TRAVEL=.32
def ease(t):
    t=np.clip(t,0,1)
    return t**3*(10+t*(-15+6*t))
def yaw_matrix(degrees):
    a=radians(degrees)
    return np.array([[cos(a),-sin(a)],[sin(a),cos(a)]])
def ankle_at(side,progress,arrival):
    if arrival:
        center=np.array([OFFSET,-TRAVEL])*(1-progress)
        yaw=YAW*(1-progress)
    else:
        center=np.array([0,-TRAVEL*progress])
        yaw=0.
    return center+yaw_matrix(yaw)@np.array([side*.165,0]),yaw
def steps(t,arrival):
    phase=t*3
    progress=np.zeros(2)
    height=np.zeros(2)
    planted=[True,True]
    for i,j in enumerate([0,1,0]):
        local=(phase-i-.23)/.54
        u=ease(local)
        progress[j]+=u*(1 if j==1 else .5)
        if 0<local<1:
            height[j]=.040*sin(pi*u)**1.5
            planted[j]=False
    feet=[ankle_at(sign,p,arrival) for sign,p in zip([1,-1],progress)]
    return feet,height,planted
def shift(t):
    # Smoother alternating support transfer. Its first and last two derivatives vanish.
    knots=[0,1/6,.5,5/6,1]
    values=[0,-.107,.107,-.107,0]
    i=min(3,np.searchsorted(knots,t,side='right')-1)
    return values[i]+(values[i+1]-values[i])*ease((t-knots[i])/(knots[i+1]-knots[i]))
