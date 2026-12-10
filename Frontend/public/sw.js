
self.addEventListener("push", (event) =>{
    const data = event.data ? event.data.json():{};
    const title = data.title || "New Message";
    const option = {
        body: data.body || "You have a new message",
        icon:"/vite.svg",
        badge:"/vite.svg",
        data:{
            url:"/chat",
        },
    };
    event.waitUntil(self.registration.showNotification(title,option));

});

self.addEventListener("notificationclick",(event) =>{
    event.notification.close();
    event.waitUntil(
        client.matchAll({type:"window", includeUncontrolled:true}).then((clientList)=>{
            for(const client of clientList){
                if(client.url.includes("/chat") && "focus" in client){
                    return client.focus();
                }
            }
            if(clients.openWindow){
                return clients.openWindow("/chat");
            }
        })
    )
})