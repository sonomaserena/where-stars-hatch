import json,sys,subprocess
style=sys.argv[1]
plan=[]
for skin in ['deep','light']:
    for angle in [-35,0,-90,180, -35]:
        close=len(plan)%5==4
        view=dict(yaw=angle,zoom=1.485,y=1.432)
        if close: view.update(zoom=2.18,y=1.43,x=-.182)
        plan.append([dict(style=style,skin=skin,colour='honey'),view])
subprocess.run(['python3','experiments/player-yarn/studio.py',style+'.jpg',json.dumps(plan),'5'],check=True)
