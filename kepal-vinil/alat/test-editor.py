from editor import assess
q=dict(at=0,end=10,hit=3,location='a',ok=True,held=False,weight=1)
trace={i:dict(f=i,a=[-.5,0,0],b=[.5,0,0],cam=[1,2,3],axis=1,meshes=2,layers=1,root=[0,0,0],roll=0,gaze=[43,41]) for i in range(10)}
e,n=assess([q],trace)
assert e and any('follow' in x for x in n) and any('gaze' in x for x in n)
for i,t in trace.items():t.update(meshes=30,layers=5,gaze=[0,1],root=[max(0,i-3)*.3,0,0],response=i==4)
assert assess([q],trace)==([],[])
q['held']=True
assert any('launch' in x for x in assess([q],trace)[1])
print('Sparse set, contact, gaze and block checks passed')
